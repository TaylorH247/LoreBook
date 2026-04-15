import React from 'react';
import ReactDOM from 'react-dom';
import City from './components/City';
import Characters from './components/Characters';
import Storylines from './components/Storylines';
import AdditionalContent from './components/AdditionalContent';
import './styles/main.css';

const App = () => {
    return (
        <div>
            <h1>Book Lore</h1>
            <City />
            <Characters />
            <Storylines />
            <AdditionalContent />
        </div>
    );
};

ReactDOM.render(<App />, document.getElementById('root'));