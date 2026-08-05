import React from 'react';
import './Creators.css';
import { FaLinkedin, FaWhatsapp, FaInstagram } from 'react-icons/fa';

function Creators() {
    const creators = [
        {
            id: 1,
            name: 'K Sairam',
            role: 'Frontend Developer',
            image: 'https://res.cloudinary.com/dvvuohfxs/image/upload/v1743835785/WhatsApp_Image_2025-04-04_at_23.28.04_53c0f2a3_zwg17c.jpg',
            description: 'Passionate about creating beautiful and responsive user interfaces. Specializes in React and modern web technologies.',
            linkedin: 'https://linkedin.com',
            whatsapp: 'https://wa.me/1234567890',
            instagram: 'https://instagram.com'
        },
        {
            id: 2,
            name: 'K Kishore',
            role: 'Backend Developer',
            image: 'https://res.cloudinary.com/dvvuohfxs/image/upload/v1743835786/WhatsApp_Image_2025-04-04_at_11.47.32_4da1da8a_qghicx.jpg',
            description: 'Expert in building robust and scalable backend systems. Loves solving complex problems and optimizing performance.',
            linkedin: 'https://linkedin.com',
            whatsapp: 'https://wa.me/1234567890',
            instagram: 'https://instagram.com'
        },
        {
            id: 3,
            name: 'Uma Mahesh',
            role: 'UI/UX Designer',
            image: 'https://res.cloudinary.com/dvvuohfxs/image/upload/v1743835786/WhatsApp_Image_2025-04-04_at_11.45.41_d5466e22_jmzzaw.jpg',
            description: 'Creative designer with a keen eye for detail. Specializes in creating intuitive and engaging user experiences.',
            linkedin: 'https://linkedin.com',
            whatsapp: 'https://wa.me/1234567890',
            instagram: 'https://instagram.com'
        },
        {
            id: 4,
            name: 'Dinesh Kumar',
            role: 'Full Stack Developer',
            image: 'https://res.cloudinary.com/dvvuohfxs/image/upload/v1743835786/WhatsApp_Image_2025-04-04_at_11.46.07_bdfa4942_ulxrjd.jpg',
            description: 'Versatile developer with expertise in both frontend and backend technologies. Loves learning new technologies.',
            linkedin: 'https://linkedin.com',
            whatsapp: 'https://wa.me/1234567890',
            instagram: 'https://instagram.com'
        }
    ];

    return (
        <div className="creators-page">
            <div className="creators-header">
                <h1>Meet Our Team</h1>
                <p className="subtitle">The talented individuals behind this project</p>
            </div>

            <div className="creators-grid">
                {creators.map((creator) => (
                    <div key={creator.id} className="creator-card">
                        <div className="creator-image-container">
                            <img src={creator.image} alt={creator.name} className="creator-image" />
                            <div className="social-links">
                                <a href={creator.linkedin} target="_blank" rel="noopener noreferrer" className="social-link">
                                    <FaLinkedin />
                                </a>
                                <a href={creator.whatsapp} target="_blank" rel="noopener noreferrer" className="social-link">
                                    <FaWhatsapp />
                                </a>
                                <a href={creator.instagram} target="_blank" rel="noopener noreferrer" className="social-link">
                                    <FaInstagram />
                                </a>
                            </div>
                        </div>
                        <div className="creator-info">
                            <h2>{creator.name}</h2>
                            <p className="role">{creator.role}</p>
                            <p className="description">{creator.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Creators; 