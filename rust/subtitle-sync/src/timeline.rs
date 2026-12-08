use std::cell::RefCell;

struct Cue {
    source_index: u32,
    start: f64,
    end: f64,
    max_end: f64,
}

struct Timeline {
    cues: Vec<Cue>,
    active: Vec<u32>,
}

thread_local! {
    static TIMELINES: RefCell<Vec<Option<Timeline>>> = const { RefCell::new(Vec::new()) };
}

pub(super) fn insert(input: &[f64]) -> u32 {
    if input.is_empty() || !input.len().is_multiple_of(2) {
        return 0;
    }
    let mut cues: Vec<_> = input
        .as_chunks::<2>()
        .0
        .iter()
        .enumerate()
        .filter_map(|(index, pair)| {
            let (start, end) = (pair[0], pair[1]);
            (start.is_finite() && end.is_finite() && end >= start).then_some(Cue {
                source_index: index as u32,
                start,
                end,
                max_end: end,
            })
        })
        .collect();
    // Numeric comparison keeps -0 and +0 tied, like the original JavaScript sort.
    cues.sort_by(|a, b| {
        a.start
            .partial_cmp(&b.start)
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut max_end = f64::NEG_INFINITY;
    for cue in &mut cues {
        max_end = max_end.max(cue.end);
        cue.max_end = max_end;
    }
    let timeline = Timeline {
        cues,
        active: Vec::new(),
    };
    TIMELINES.with_borrow_mut(|slots| {
        if let Some(index) = slots.iter().position(Option::is_none) {
            slots[index] = Some(timeline);
            (index + 1) as u32
        } else {
            slots.push(Some(timeline));
            slots.len() as u32
        }
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn release_cues(handle: u32) {
    TIMELINES.with_borrow_mut(|slots| {
        if let Some(slot) = slots.get_mut(handle.wrapping_sub(1) as usize) {
            *slot = None;
        }
    });
}

#[unsafe(no_mangle)]
pub extern "C" fn active_cues(handle: u32, time: f64) -> usize {
    TIMELINES.with_borrow_mut(|slots| {
        let Some(Some(timeline)) = slots.get_mut(handle.wrapping_sub(1) as usize) else {
            return 0;
        };
        let split = timeline.cues.partition_point(|cue| cue.start <= time);
        timeline.active.clear();
        for cue in timeline.cues[..split].iter().rev() {
            if cue.max_end < time {
                break;
            }
            if cue.end >= time {
                timeline.active.push(cue.source_index);
            }
        }
        timeline.active.reverse();
        timeline.active.len()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn active_cue_ids(handle: u32) -> *const u32 {
    TIMELINES.with_borrow(|slots| {
        slots
            .get(handle.wrapping_sub(1) as usize)
            .and_then(Option::as_ref)
            .map_or(std::ptr::null(), |timeline| timeline.active.as_ptr())
    })
}

#[cfg(test)]
mod tests {
    use super::{TIMELINES, active_cues, insert, release_cues};

    #[test]
    fn indexes_overlaps_and_keeps_equal_start_order() {
        let handle = insert(&[10.0, 13.0, 0.0, 30.0, 10.0, 12.0, 20.0, 19.0]);
        assert_eq!(active_cues(handle, 12.0), 3);
        TIMELINES.with_borrow(|slots| {
            assert_eq!(
                slots[handle as usize - 1].as_ref().unwrap().active,
                [1, 0, 2]
            );
        });
        release_cues(handle);
        assert_eq!(active_cues(handle, 12.0), 0);
    }
}
