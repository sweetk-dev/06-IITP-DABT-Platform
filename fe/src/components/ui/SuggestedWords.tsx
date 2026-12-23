import { Link } from 'react-router-dom';
import { SUGGESTED_SEARCH_WORDS } from '@iitp-dabt-platform/common';
import { getDataListPath } from '../../routes';

export function SuggestedWords() {
  return (
    <div className="words suggest">
      <span className="words-label" id="suggested-words">추천 단어</span>
      <ul className="words" aria-labelledby="suggested-words">
        {SUGGESTED_SEARCH_WORDS.map((word) => (
          <li key={word}><Link to={getDataListPath({ q: word })}>{word}</Link></li>
        ))}
      </ul>
    </div>
  );
}
