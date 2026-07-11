import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useCommunities } from '../../context/AppContext';
import AuthLayout from '../../layouts/AuthLayout';
import ProfilePictureEditor from '../../components/ProfilePictureEditor/ProfilePictureEditor';
import './CreateProfile.css';

const CreateProfile = () => {
  const { currentUser, updateProfile } = useAuth();
  const { communities } = useCommunities();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  
  // Step 1 Form States
  const [age, setAge] = useState(22);
  const [gender, setGender] = useState('Female');
  const [bio, setBio] = useState('');
  
  // Step 2 Form States (Communities)
  const [selectedCommunities, setSelectedCommunities] = useState([]);

  // Step 3 Form States (Interests)
  const [selectedInterests, setSelectedInterests] = useState([]);
  
  const INTEREST_OPTIONS = [
    "Coffee", "Vinyl Records", "Live Music", "Cooking", "Hiking", 
    "Gaming", "Anime", "Cinema", "Thrifting", "Astrology", 
    "Literature", "Late Nights", "EDM", "Backpacking", "Gardening"
  ];

  const handleNextStep = () => {
    if (step === 1) {
      if (parseInt(age) < 18) {
        setError("You must be 18 years or older to register!");
        return;
      }
    }
    setError('');
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setStep(prev => prev - 1);
  };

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

  const handleComplete = (e) => {
    e.preventDefault();
    if (parseInt(age) < 18) {
      setError("You must be 18 years or older to register!");
      return;
    }
    
    // Save details to currentUser profile via Context
    updateProfile({
      age: parseInt(age),
      gender,
      bio: bio || "Hey there! I am on RELATE.",
      communities: selectedCommunities,
      interests: selectedInterests
    });

    navigate('/home');
  };

  return (
    <AuthLayout>
      <div className="create-profile-wrapper">
        <div className="step-indicator">
          <div className="step-dots">
            <span className={`dot ${step >= 1 ? 'active' : ''}`}></span>
            <span className={`dot ${step >= 2 ? 'active' : ''}`}></span>
            <span className={`dot ${step >= 3 ? 'active' : ''}`}></span>
          </div>
          <span className="step-text">Step {step} of 3</span>
        </div>

        {step === 1 && (
          <div className="step-container anim-fade-in">
            <h2>Tell us about yourself</h2>
            <p className="step-subtitle">Let other members know the basics.</p>
            {error && <div className="form-error-alert" style={{ color: 'var(--error-color, #ff4d4d)', marginBottom: '1rem', fontWeight: 'bold' }}>{error}</div>}

            {/* WhatsApp-Style Profile Picture Setup */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <ProfilePictureEditor size="xlarge" />
            </div>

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
              />
            </div>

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

            <div className="input-group">
              <label className="input-label" htmlFor="bio">About Me (Bio)</label>
              <textarea 
                id="bio"
                className="input-field textarea-field"
                rows="4"
                placeholder="What are you like? Be honest about what you want..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <button className="btn btn-primary btn-full" onClick={handleNextStep}>
              Next Step
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="step-container anim-fade-in">
            <h2>Select Communities</h2>
            <p className="step-subtitle">Which relationship intentions do you align with? You can join multiple.</p>

            <div className="communities-selection-list">
              {communities.map(comm => {
                const isSelected = selectedCommunities.includes(comm.id);
                return (
                  <div 
                    key={comm.id}
                    className={`comm-select-card glass-interactive ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleToggleCommunity(comm.id)}
                    style={{ '--comm-color': comm.color }}
                  >
                    <div className="comm-select-header">
                      <span className="comm-emoji">{comm.emoji}</span>
                      <h4>{comm.name}</h4>
                    </div>
                    <p>{comm.description}</p>
                    <div className="checkbox-indicator">
                      {isSelected ? '✓ Joined' : '+ Join'}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="step-nav-buttons">
              <button className="btn btn-secondary" onClick={handlePrevStep}>Back</button>
              <button 
                className="btn btn-primary" 
                onClick={handleNextStep}
                disabled={selectedCommunities.length === 0}
              >
                Next Step
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="step-container anim-fade-in">
            <h2>Your Interests</h2>
            <p className="step-subtitle">Select tags that represent your hobbies and lifestyle.</p>

            <div className="interests-selection-grid">
              {INTEREST_OPTIONS.map(interest => {
                const isSelected = selectedInterests.includes(interest);
                return (
                  <button 
                    key={interest}
                    className={`interest-select-tag ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleToggleInterest(interest)}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>

            <div className="step-nav-buttons">
              <button className="btn btn-secondary" onClick={handlePrevStep}>Back</button>
              <button className="btn btn-primary" onClick={handleComplete}>
                Complete Profile
              </button>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
};

export default CreateProfile;
