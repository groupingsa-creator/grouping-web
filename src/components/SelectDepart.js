import React from 'react';

function SelectDepart(props) {
  const handleChange = (e) => {
    const selectedId = parseInt(e.target.value);
    const selectedVille = props.villes.find(ville => ville.id === selectedId);
    props.onSelect(selectedVille, props.compareByName);
  };

  return (
    <div className="form-floating">
      <select
        className="form-select"
        id="floatingSelect"
        aria-label="Floating label select example"
        value={props.selected?.id || ''}
        onChange={handleChange}
        disabled={props.disabled}
      >
        <option value="">{props.labeled}</option>
        {props.villes.map((ville) => (
          <option key={ville.id} value={ville.id}>
            {ville.ville}
          </option>
        ))}
      </select>
      <label htmlFor="floatingSelect">{props.labeled}</label>
    </div>
  );
}

export default SelectDepart;
