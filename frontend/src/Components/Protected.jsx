import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Protected() {
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://ec2-54-81-29-32.compute-1.amazonaws.com:3001/protected', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setMessage(response.data.message);
            } catch (error) {
                setMessage('Access denied');
            }
        };

        fetchData();
    }, []);

    return <div>{message}</div>;
}

export default Protected;
