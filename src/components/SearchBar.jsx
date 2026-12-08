import React from "react";

export default function SearchBar({ value, onChange }) {
  const showHint = value.length > 0 && value.trim().length < 2;

  return (
    <div className="search-field">
      <label className="field-label" htmlFor="post-search">Поиск по заголовку</label>
      <div className="search-input-wrap">
        <span className="search-icon" aria-hidden="true">⌕</span>
        <input
          id="post-search"
          className="text-input search-input"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Например, прогулка"
          autoComplete="off"
        />
      </div>
      {showHint && (
        <p className="field-hint">Введите не менее 2 символов для поиска.</p>
      )}
    </div>
  );
}
