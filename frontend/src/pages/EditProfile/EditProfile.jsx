import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useCommunities } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import { FiArrowLeft, FiSave } from 'react-icons/fi';
import ProfilePictureEditor from '../../components/ProfilePictureEditor/ProfilePictureEditor';
import './EditProfile.css';

const EditProfile = () => {
  const { currentUser, updateProfile } = useAuth();
  const { communities } = useCommunities();
  const navigate = useNavigate();

  // Form States
  const [name, setName] = useState(currentUser?.name || '');
  const [age, setAge] = useState(currentUser?.age || 18);
  const [gender, setGender] = useState(currentUser?.gender || 'Female');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [profilePicture, setProfilePicture] = useState(currentUser?.profilePicture || '');
  const [selectedCommunities, setSelectedCommunities] = useState(currentUser?.communities || []);
  const [selectedInterests, setSelectedInterests] = useState(currentUser?.interests || []);
  const [customInterest, setCustomInterest] = useState('');
  const [error, setError] = useState('');

  // Removed legacy handleFileChange (handled by ProfilePictureEditor)

  const handleAddCustomInterest = (e) => {
    e.preventDefault();
    const val = customInterest.trim();
    if (val && !selectedInterests.includes(val)) {
      setSelectedInterests(prev => [...prev, val]);
      setCustomInterest('');
    }
  };

  const INTEREST_OPTIONS = [
    "Coffee", "Vinyl Records", "Live Music", "Cooking", "Hiking", 
    "Gaming", "Anime", "Cinema", "Thrifting", "Astrology", 
    "Literature", "Late Nights", "EDM", "Backpacking", "Gardening"
  ];

  const handleToggleCommunity = (id) => {
    setSelectedCommunities(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const handleToggleInterest = (interest) => {
    setSelectedInterests(prev => 
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (parseInt(age) < 18) {
      setError("You must be 18 years or older to save profile changes!");
      return;
    }
    setError('');

    updateProfile({
      name,
      age: parseInt(age),
      gender,
      bio,
      profilePicture,
      communities: selectedCommunities,
      interests: selectedInterests
    });

    navigate('/profile');
  };

  return (
    <MainLayout>
      <div className="edit-profile-page-wrapper anim-fade-in">
        {/* Header Navigation */}
        <div className="edit-profile-nav">
          <button className="back-link-btn" onClick={() => navigate('/profile')}>
            <FiArrowLeft /> Cancel
          </button>
        </div>

        <div className="edit-profile-card glass">
          <h2>Edit Profile</h2>
          <p className="edit-profile-subtitle">Update your profile info, select your communities, and choose interests.</p>

          <form onSubmit={handleSubmit} className="edit-profile-form">
            {error && <div className="form-error-alert" style={{ color: '#ff4d4d', marginBottom: '1.5rem', fontWeight: 'bold' }}>{error}</div>}
            
            {/* WhatsApp-Style Profile Picture Setup */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <ProfilePictureEditor size="xlarge" onImageChange={(newUrl) => setProfilePicture(newUrl)} />
            </div>

            {/* Name */}
            <div className="input-group">
              <label className="input-label" htmlFor="name">Display Name</label>
              <input 
                type="text" 
                id="name"
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-row-two">
              {/* Age */}
              <div className="input-group">
                <label className="input-label" htmlFor="age">Age</label>
                <input 
                  type="number" 
                  id="age"
                  min="18"
                  max="99"
                  className="input-field"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                />
              </div>

              {/* Gender */}
              <div className="input-group">
                <label className="input-label" htmlFor="gender">Gender</label>
                <select 
                  id="gender" 
                  className="input-field"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Transgender">Transgender</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            {/* Legacy URL inputs removed. Profile Picture is now managed at the top of the form. */}

            {/* Bio */}
            <div className="input-group">
              <label className="input-label" htmlFor="bio">About Me (Bio)</label>
              <textarea 
                id="bio"
                className="input-field textarea-field"
                rows="4"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            {/* Communities Checkbox Selection */}
            <div className="edit-section-block">
              <h3>Relationship Communities</h3>
              <p className="edit-block-subtitle">Choose which communities you'd like to join or leave. You will only browse/be visible inside selected communities.</p>
              
              <div className="edit-communities-checkboxes">
                {communities.map(comm => {
                  const isChecked = selectedCommunities.includes(comm.id);
                  return (
                    <label 
                      key={comm.id} 
                      className={`community-checkbox-card ${isChecked ? 'checked' : ''}`}
                      style={{ '--comm-color': comm.color }}
                    >
                      <input 
                        type="checkbox" 
                        checked={isChecked}
                        onChange={() => handleToggleCommunity(comm.id)}
                      />
                      <div className="checkbox-card-content">
                        <span className="checkbox-emoji">{comm.emoji}</span>
                        <div className="checkbox-text-details">
                          <h5>{comm.name}</h5>
                          <p>{comm.description}</p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Interests Toggle Selection */}
            <div className="edit-section-block">
              <h3>Interests</h3>
              <p className="edit-block-subtitle">Select tags to showcase your lifestyle or enter your own custom interests.</p>
              
              <div className="interests-selection-grid" style={{ marginBottom: '1rem' }}>
                {INTEREST_OPTIONS.map(interest => {
                  const isSelected = selectedInterests.includes(interest);
                  return (
                    <button 
                      key={interest}
                      type="button"
                      className={`interest-select-tag ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleToggleInterest(interest)}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>

              {/* Custom interests already added that are not in the predefined list */}
              {selectedInterests.filter(i => !INTEREST_OPTIONS.includes(i)).length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <label className="input-label" style={{ fontSize: '0.85rem' }}>Your Custom Tags:</label>
                  <div className="interests-selection-grid">
                    {selectedInterests.filter(i => !INTEREST_OPTIONS.includes(i)).map(interest => (
                      <button
                        key={interest}
                        type="button"
                        className="interest-select-tag selected"
                        style={{ background: 'var(--primary-color)', color: '#fff' }}
                        onClick={() => handleToggleInterest(interest)}
                      >
                        {interest} ✕
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Add Custom Interest Box */}
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <input 
                  type="text" 
                  className="input-field"
                  placeholder="e.g. Cooking, Surfing, Coding..."
                  value={customInterest}
                  onChange={(e) => setCustomInterest(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={handleAddCustomInterest}
                >
                  + Add Tag
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full submit-save-btn">
              <FiSave /> Save Changes
            </button>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default EditProfile;
