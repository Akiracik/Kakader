import React, { useState, useRef } from 'react';
import { toPng } from 'html-to-image';
import { Download, Truck, Image as ImageIcon } from 'lucide-react';
import KakaderCard from './components/KakaderCard';

function App() {
  const [formData, setFormData] = useState({
    name: 'RECEP',
    surname: 'İVEDİK',
    memberNo: '0000128',
    photo: null,
  });

  const cardRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData((prev) => ({
          ...prev,
          photo: event.target.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const downloadCard = async () => {
    if (cardRef.current === null) return;
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `kakader-kimlik-${formData.name}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to download image', err);
    }
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <div className="logo-container">
          <Truck className="logo-icon" size={32} color="#db8c22" />
          <h1 className="logo-text">KAKADER Sistemi</h1>
        </div>

        <div className="form-container">
          <div className="form-group">
            <label>Ad</label>
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleInputChange} 
              placeholder="Adınızı girin"
            />
          </div>

          <div className="form-group">
            <label>Soyad</label>
            <input 
              type="text" 
              name="surname" 
              value={formData.surname} 
              onChange={handleInputChange} 
              placeholder="Soyadınızı girin"
            />
          </div>

          <div className="form-group">
            <label>Üye No</label>
            <input 
              type="text" 
              name="memberNo" 
              value={formData.memberNo} 
              onChange={handleInputChange} 
              placeholder="Örn: 0000128"
            />
          </div>

          <div className="form-group">
            <label>Fotoğraf</label>
            <div className="photo-upload-box" onClick={() => document.getElementById('photo-upload').click()}>
              <input 
                type="file" 
                id="photo-upload" 
                accept="image/*" 
                onChange={handlePhotoUpload} 
                style={{display: 'none'}} 
              />
              {formData.photo ? (
                <div style={{width: '100%', height: '100%', backgroundImage: `url(${formData.photo})`, backgroundSize: 'cover', backgroundRepeat: 'no-repeat', backgroundPosition: 'center'}} />
              ) : (
                <div className="upload-placeholder">
                  <ImageIcon size={32} opacity={0.6} />
                  <span>Tıkla ve resim seç</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="preview-area">
        <div className="card-wrapper">
          <KakaderCard data={formData} ref={cardRef} />
        </div>
        
        <button className="download-btn" onClick={downloadCard}>
          <Download size={20} />
          Sipariş Ver
        </button>
      </div>
    </div>
  );
}

export default App;
