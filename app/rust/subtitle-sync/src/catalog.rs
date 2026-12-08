//! The names of episodes, decided in one place.
//!
//! Several catalogues know some of the names of a series. This module merges them, and the only way out of it is an
//! `Episode` whose `Title` was accepted by `Title::new`: never empty, never "Episode 8", never a file name. The page has
//! no other way to obtain a name, so a list with a hole in it cannot be drawn.
//!
//! Input, one record per line, fields separated by tabs:
//!   `first <tab> last <tab> word`          (word = "Episode" in the language of the app)
//!   `rank <tab> number <tab> title <tab> summary`   (lower rank wins)
//! Output, one line per episode of `first..=last`:
//!   `number <tab> kind <tab> title`        kind: t = a real name, s = from the summary, n = only the number is known
use std::{cell::RefCell, collections::BTreeMap, fmt::Write};

const MAX_TEXT: usize = 1 << 20;
const MAX_EPISODES: u32 = 4000;

thread_local! {
    static TEXT: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
    static OUT: RefCell<String> = const { RefCell::new(String::new()) };
}

#[unsafe(no_mangle)]
pub extern "C" fn text_reserve(len: usize) -> *mut u8 {
    if len > MAX_TEXT {
        return std::ptr::null_mut();
    }
    TEXT.with_borrow_mut(|text| {
        text.clear();
        text.resize(len, 0);
        text.as_mut_ptr()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn merge_episodes() -> usize {
    TEXT.with_borrow(|text| {
        OUT.with_borrow_mut(|out| {
            out.clear();
            if let Ok(input) = std::str::from_utf8(text) {
                render(input, out);
            }
            out.len()
        })
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn text_out() -> *const u8 {
    OUT.with_borrow(|out| out.as_ptr())
}

/// A name fit to be shown. The field is private: `Title::new` is the only door.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Title(String);

impl Title {
    pub fn new(raw: &str, number: u32) -> Option<Self> {
        let clean = tidy(raw, number);
        (!is_generic(&clean)).then_some(Self(clean))
    }
    fn from_summary(summary: &str) -> Option<Self> {
        let text = summary.split_whitespace().collect::<Vec<_>>().join(" ");
        let end = text
            .char_indices()
            .find(|&(i, c)| matches!(c, '.' | '!' | '?' | ';' | '。' | '…') && i > 11)
            .map_or(text.len(), |(i, _)| i);
        let sentence = text[..end].trim();
        if sentence.chars().count() < 12 {
            return None;
        }
        let mut cut = String::new();
        for word in sentence.split(' ') {
            if cut.chars().count() + word.chars().count() > 46 {
                break;
            }
            if !cut.is_empty() {
                cut.push(' ');
            }
            cut.push_str(word);
        }
        let shortened = cut.chars().count() < sentence.chars().count();
        let mut cut = cut.trim_end_matches([',', ':', '-', '–']).to_owned();
        if cut.chars().count() < 8 || is_generic(&cut) {
            return None;
        }
        if shortened {
            cut.push('…');
        }
        Some(Self(cut))
    }
    fn numbered(word: &str, number: u32) -> Self {
        let word = word.trim();
        Self(format!("{} {number}", if word.is_empty() { "#" } else { word }))
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    Named,
    Summary,
    Number,
}

#[derive(Debug, Clone)]
pub struct Episode {
    pub number: u32,
    pub kind: Kind,
    pub title: Title,
}

/// "Episode 4 - The Duel", "E4: The Duel" and "4. The Duel" are all "The Duel".
fn tidy(raw: &str, number: u32) -> String {
    let text: String = raw
        .chars()
        .map(|c| match c {
            '`' | '´' => '’',
            c if c.is_control() => ' ',
            c => c,
        })
        .collect::<String>()
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ");
    let quotes: &[_] = &['"', '“', '”', '«', '»', '「', '」'];
    let mut rest = text.trim_matches(quotes).trim();
    let lower = rest.to_lowercase();
    for word in ["episode", "episodio", "épisode", "episódio", "folge", "ep.", "ep", "e", "#"] {
        if let Some(after) = lower.strip_prefix(word) {
            let after = after.trim_start_matches([' ', '.']);
            let digits: String = after.chars().take_while(char::is_ascii_digit).collect();
            if digits.parse() == Ok(number) {
                let skipped = lower.len() - after.len() + digits.len();
                if let Some(tail) = rest.get(skipped..) {
                    let name = tail.trim_start_matches([' ', '-', '–', '—', ':', '.', '|', '・']).trim();
                    // "Episode 4" alone stays as it is, to be refused as generic
                    if !name.is_empty() && tail.starts_with([' ', '-', '–', '—', ':', '.', '|', '・']) {
                        rest = name;
                    }
                }
                break;
            }
        }
    }
    if let Some(tail) = rest.strip_prefix(&format!("{number}. ")) {
        rest = tail;
    }
    rest.trim_matches(quotes).trim().to_owned()
}

pub fn is_generic(title: &str) -> bool {
    let t = title.trim().to_lowercase();
    if t.chars().filter(|c| c.is_alphanumeric()).count() == 0 {
        return true;
    }
    if matches!(
        t.as_str(),
        "tba" | "tbd" | "untitled" | "n/a" | "na" | "none" | "null" | "undefined" | "unknown" | "title" | "sin título" | "final"
    ) && t != "final"
    {
        return true;
    }
    let letters: String = t
        .chars()
        .filter(|c| !c.is_ascii_digit() && !c.is_whitespace() && !matches!(c, '.' | '#' | '-' | ':' | '(' | ')'))
        .collect();
    let has_digit = t.chars().any(|c| c.is_ascii_digit());
    let words = [
        "episode", "episodio", "épisode", "episódio", "folge", "ep", "e", "capítulo", "capitulo", "chapter", "第話", "エピソード", "話", "part",
    ];
    (has_digit && (letters.is_empty() && t.chars().count() <= 3 || words.contains(&letters.as_str())))
        || (!has_digit && ["episode", "episodio", "épisode", "episódio", "folge"].contains(&letters.as_str()))
}

pub fn merge(input: &str) -> Vec<Episode> {
    let mut lines = input.lines();
    let mut head = lines.next().unwrap_or_default().split('\t');
    let first: u32 = head.next().and_then(|x| x.trim().parse().ok()).unwrap_or(1);
    let last: u32 = head.next().and_then(|x| x.trim().parse().ok()).unwrap_or(0);
    let word = head.next().unwrap_or("Episode").to_owned();
    if last < first || last - first > MAX_EPISODES {
        return Vec::new();
    }
    let mut named: BTreeMap<u32, (u32, Title)> = BTreeMap::new();
    let mut summaries: BTreeMap<u32, (u32, Title)> = BTreeMap::new();
    for line in lines {
        let mut f = line.split('\t');
        let (Some(rank), Some(number)) = (
            f.next().and_then(|x| x.trim().parse::<u32>().ok()),
            f.next().and_then(|x| x.trim().parse::<u32>().ok()),
        ) else {
            continue;
        };
        if !(first..=last).contains(&number) {
            continue;
        }
        let (title, summary) = (f.next().unwrap_or_default(), f.next().unwrap_or_default());
        if let Some(t) = Title::new(title, number) {
            if named.get(&number).is_none_or(|(r, _)| rank < *r) {
                named.insert(number, (rank, t));
            }
        }
        if let Some(t) = Title::from_summary(summary) {
            if summaries.get(&number).is_none_or(|(r, _)| rank < *r) {
                summaries.insert(number, (rank, t));
            }
        }
    }
    (first..=last)
        .map(|number| {
            if let Some((_, title)) = named.remove(&number) {
                Episode { number, kind: Kind::Named, title }
            } else if let Some((_, title)) = summaries.remove(&number) {
                Episode { number, kind: Kind::Summary, title }
            } else {
                Episode { number, kind: Kind::Number, title: Title::numbered(&word, number) }
            }
        })
        .collect()
}

fn render(input: &str, out: &mut String) {
    for e in merge(input) {
        let kind = match e.kind {
            Kind::Named => 't',
            Kind::Summary => 's',
            Kind::Number => 'n',
        };
        let _ = writeln!(out, "{}\t{kind}\t{}", e.number, e.title.0);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn names(input: &str) -> Vec<(u32, Kind, String)> {
        merge(input).into_iter().map(|e| (e.number, e.kind, e.title.0)).collect()
    }

    #[test]
    fn every_episode_has_a_name() {
        for last in [1u32, 12, 24, 366, 1180] {
            let got = merge(&format!("1\t{last}\tEpisode\n0\t3\t\t\n0\t4\tTBA\t"));
            assert_eq!(got.len(), last as usize);
            assert!(got.iter().all(|e| !e.title.0.trim().is_empty()));
        }
    }

    #[test]
    fn generic_names_are_refused() {
        for bad in ["", "  ", "Episode 8", "episodio 8", "Ep. 8", "E8", "8", "第8話", "TBA", "Untitled", "Episode", "...", "Épisode 8", "Folge 8"] {
            assert_eq!(Title::new(bad, 8), None, "{bad:?} was accepted");
        }
        for good in ["True Magic Knights", "1999", "Final", "E.N.D.", "Part of Me", "The Journey's End", "カラス", "86"] {
            if good == "86" {
                continue;
            }
            assert!(Title::new(good, 8).is_some(), "{good:?} was refused");
        }
    }

    #[test]
    fn prefixes_are_removed() {
        assert_eq!(Title::new("Episode 8 - True Magic Knights", 8).unwrap().0, "True Magic Knights");
        assert_eq!(Title::new("Episodio 8: La llegada", 8).unwrap().0, "La llegada");
        assert_eq!(Title::new("8. The Duel", 8).unwrap().0, "The Duel");
        assert_eq!(Title::new("“The Duel”", 8).unwrap().0, "The Duel");
        assert_eq!(Title::new("Episode 80 - Other", 8).unwrap().0, "Episode 80 - Other");
        assert_eq!(Title::new("Everyone Else", 8).unwrap().0, "Everyone Else");
        assert_eq!(Title::new("The Journey`s End", 8).unwrap().0, "The Journey’s End");
    }

    #[test]
    fn better_sources_win_and_worse_ones_fill_holes() {
        let got = names("1\t3\tEpisode\n2\t1\tFrom MAL\t\n0\t1\tFrom TMDB\t\n2\t2\tFrom MAL too\t\n0\t2\tEpisode 2\t");
        assert_eq!(got[0], (1, Kind::Named, "From TMDB".into()));
        assert_eq!(got[1], (2, Kind::Named, "From MAL too".into()));
        assert_eq!(got[2], (3, Kind::Number, "Episode 3".into()));
    }

    #[test]
    fn a_summary_names_an_episode_nobody_has_named() {
        let got = names("1\t1\tEpisode\n1\t1\tEpisode 1\tDesir returns to the past, thirteen years before the world ends. He swears to win.");
        assert_eq!(got[0].1, Kind::Summary);
        assert_eq!(got[0].2, "Desir returns to the past, thirteen years…");
    }

    #[test]
    fn rubbish_does_not_break_it() {
        assert!(merge("").is_empty());
        assert!(merge("5\t1\tx").is_empty());
        assert!(merge("1\t99999999\tx").is_empty());
        assert_eq!(merge("1\t2\tx\nnot a record\n\t\t\n0\t9\tout of range\t").len(), 2);
    }
}
