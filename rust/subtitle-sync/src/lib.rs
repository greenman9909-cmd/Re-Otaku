//! Playback calculations shared by the Rust Lab's HLS and subtitle controls.
mod timeline;
mod subtitle_lookup;
mod catalog;

use std::{cell::RefCell, fmt::Write};

const MAX_INPUT: usize = 24_000;
const MAX_SECONDS: f64 = 86_400.0;
const STEPS: i32 = 240;

thread_local! {
    static INPUT: RefCell<Vec<f64>> = const { RefCell::new(Vec::new()) };
    static MENU: RefCell<String> = const { RefCell::new(String::new()) };
}

#[unsafe(no_mangle)]
pub extern "C" fn reserve(count: usize) -> *mut f64 {
    if count > MAX_INPUT {
        return std::ptr::null_mut();
    }
    INPUT.with_borrow_mut(|input| {
        input.resize(count, 0.0);
        input.as_mut_ptr()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn align(reference_count: usize) -> f64 {
    INPUT.with_borrow(|input| {
        input
            .split_at_checked(reference_count)
            .map_or(f64::NAN, |(reference, cues)| {
                subtitle_offset(reference, cues)
            })
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn index_cues() -> u32 {
    INPUT.with_borrow(|input| timeline::insert(input))
}

/// Select the highest advertised height within the cap or the lowest available rendition.
#[unsafe(no_mangle)]
pub extern "C" fn select_rendition(cap: f64) -> i32 {
    INPUT.with_borrow(|input| {
        if input.is_empty() || !cap.is_finite() || input.iter().any(|height| !height.is_finite()) {
            return -1;
        }
        let mut lowest = 0;
        let mut preferred = None;
        for (index, &height) in input.iter().enumerate() {
            if height < input[lowest] {
                lowest = index;
            }
            if height <= cap && preferred.is_none_or(|previous| height > input[previous]) {
                preferred = Some(index);
            }
        }
        preferred.unwrap_or(lowest) as i32
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn render_renditions(selected: i32) -> usize {
    INPUT.with_borrow(|input| MENU.with_borrow_mut(|html| {
        html.clear();
        for (index, pair) in input.as_chunks::<2>().0.iter().enumerate().rev() {
            let (height, bitrate) = (pair[0], pair[1]);
            let active = index as i32 == selected;
            let class = if active { "on" } else { "" };
            let _ = write!(html, "<button type=\"button\" data-q=\"{index}\" class=\"{class}\" aria-pressed=\"{active}\"><span>");
            if height > 0.0 {
                let _ = write!(html, "{height:.0}p");
            } else {
                html.push_str("?p");
            }
            if bitrate > 0.0 {
                let _ = write!(html, " · {:.1} Mbps", bitrate / 1e6);
            }
            html.push_str(if active { "</span>✓</button>" } else { "</span></button>" });
        }
        html.len()
    }))
}

#[unsafe(no_mangle)]
pub extern "C" fn rendition_markup() -> *const u8 {
    MENU.with_borrow(|html| html.as_ptr())
}

fn subtitle_offset(reference: &[f64], cues: &[f64]) -> f64 {
    if reference.len() < 10 || cues.is_empty() {
        return 0.0;
    }
    if reference
        .iter()
        .chain(cues)
        .any(|time| !time.is_finite() || time.abs() > MAX_SECONDS)
    {
        return f64::NAN;
    }

    // JavaScript's Math.round resolves negative half values toward positive infinity.
    let mark = |time: f64| {
        let scaled = time * 2.0;
        let whole = scaled.floor();
        whole as i32 + i32::from(scaled - whole >= 0.5)
    };
    let low = reference.iter().copied().map(mark).min().unwrap_or(0);
    let high = reference.iter().copied().map(mark).max().unwrap_or(0);
    let mut present = vec![false; (high - low + 1) as usize];
    for &time in reference {
        present[(mark(time) - low) as usize] = true;
    }

    let mut best_step = 0;
    let mut best_hits = 0;
    for step in -STEPS..=STEPS {
        let shift = f64::from(step) * 0.25;
        let hits = cues
            .iter()
            .filter(|&&time| {
                let index = (mark(time + shift) - low) as usize;
                present.get(index).copied().unwrap_or(false)
            })
            .count();
        if hits > best_hits {
            best_hits = hits;
            best_step = step;
        }
    }
    let minimum = ((cues.len() + 2) / 5).clamp(5, 25);
    if best_hits >= minimum {
        f64::from(best_step) * 0.25
    } else {
        0.0
    }
}

#[cfg(test)]
mod tests {
    use super::{INPUT, select_rendition, subtitle_offset};

    #[test]
    fn rendition_selection_keeps_manifest_order_for_equal_resolutions() {
        INPUT.with_borrow_mut(|input| input.extend([1080.0, 480.0, 720.0, 720.0]));
        assert_eq!(select_rendition(720.0), 2);
        assert_eq!(select_rendition(360.0), 1);
        assert_eq!(select_rendition(1080.0), 0);
    }

    #[test]
    fn returns_zero_for_short_or_unrelated_tracks() {
        assert_eq!(subtitle_offset(&[0.0; 9], &[0.0]), 0.0);
        assert_eq!(subtitle_offset(&[100.0; 10], &[200.0; 20]), 0.0);
    }

    #[test]
    fn aligns_shifts_up_to_sixty_seconds() {
        let reference: Vec<_> = (0..12).map(|i| 100.0 + f64::from(i) * 17.0).collect();
        let cues: Vec<_> = reference.iter().map(|start| start + 45.0).collect();
        assert_eq!(subtitle_offset(&reference, &cues), -45.25);
    }

    #[test]
    fn chooses_the_first_matching_shift_for_a_tie() {
        let reference: Vec<_> = (0..10).map(|i| f64::from(i) * 50.0).collect();
        let cues: Vec<_> = reference.iter().map(|start| start + 3.0).collect();
        assert_eq!(subtitle_offset(&reference, &cues), -3.25);
    }

    #[test]
    fn rejects_values_outside_the_accelerated_range() {
        assert!(subtitle_offset(&[0.0; 10], &[f64::INFINITY]).is_nan());
    }
}
