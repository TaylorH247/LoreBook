import React, { useEffect, useState } from 'react';
import additionalContentData from '../data/additionalContent.json';

const AdditionalContent = () => {
    const [content, setContent] = useState([]);

    useEffect(() => {
        // Simulating fetching data from additionalContent.json
        setContent(additionalContentData);
    }, []);

    return (
        <div className="additional-content">
            <h2>Additional Lore Content</h2>
            {content.length > 0 ? (
                <ul>
                    {content.map((item, index) => (
                        <li key={index}>
                            <h3>{item.title}</h3>
                            <p>{item.description}</p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No additional content available.</p>
            )}
        </div>
    );
};

export default AdditionalContent;