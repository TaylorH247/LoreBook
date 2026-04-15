import React, { useEffect, useState } from 'react';
import charactersData from '../data/characters.json';

const Characters = () => {
    const [characters, setCharacters] = useState([]);

    useEffect(() => {
        // Simulating fetching data from a JSON file
        setCharacters(charactersData);
    }, []);

    return (
        <div className="characters">
            <h2>Characters</h2>
            <ul>
                {characters.map((character, index) => (
                    <li key={index}>
                        <h3>{character.name}</h3>
                        <p><strong>Role:</strong> {character.role}</p>
                        <p><strong>Background:</strong> {character.background}</p>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Characters;