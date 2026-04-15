import React, { useEffect, useState } from 'react';

const Storylines = () => {
    const [storylines, setStorylines] = useState([]);

    useEffect(() => {
        fetch('/data/storylines.json')
            .then(response => response.json())
            .then(data => setStorylines(data))
            .catch(error => console.error('Error fetching storylines:', error));
    }, []);

    return (
        <div className="storylines">
            <h2>Storylines</h2>
            {storylines.map((storyline, index) => (
                <div key={index} className="storyline">
                    <h3>{storyline.title}</h3>
                    <p>{storyline.summary}</p>
                    <p><strong>Characters Involved:</strong> {storyline.charactersInvolved.join(', ')}</p>
                </div>
            ))}
        </div>
    );
};

export default Storylines;