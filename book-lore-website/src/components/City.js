import React, { useEffect, useState } from 'react';

const City = () => {
    const [cityData, setCityData] = useState(null);

    useEffect(() => {
        fetch('/data/city.json')
            .then(response => response.json())
            .then(data => setCityData(data))
            .catch(error => console.error('Error fetching city data:', error));
    }, []);

    if (!cityData) {
        return <div>Loading...</div>;
    }

    return (
        <div className="city">
            <h1>{cityData.name}</h1>
            <p>{cityData.description}</p>
            <h2>Landmarks</h2>
            <ul>
                {cityData.landmarks.map((landmark, index) => (
                    <li key={index}>{landmark}</li>
                ))}
            </ul>
        </div>
    );
};

export default City;