import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useCommunities } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import { FiPlus, FiCheck, FiArrowRight } from 'react-icons/fi';
import './Communities.css';

const Communities = () => {
  const { currentUser } = useAuth();
  const { communities, joinCommunity, leaveCommunity } = useCommunities();
  const navigate = useNavigate();

  const handleToggleCommunity = (id, isJoined) => {
    if (isJoined) {
      if (window.confirm("Are you sure you want to leave this community? Your profile will no longer be visible to other members inside it.")) {
        leaveCommunity(id);
      }
    } else {
      joinCommunity(id);
    }
  };

  return (
    <MainLayout>
      <div className="communities-page-wrapper anim-fade-in">
        <div className="communities-header">
          <h2>Relationship Communities</h2>
          <p>Join communities that match your relationship goals. You can browse members and be found only inside your joined communities.</p>
        </div>

        <div className="communities-cards-grid">
          {communities.map(comm => {
            const isJoined = currentUser?.communities?.includes(comm.id);
            return (
              <div 
                key={comm.id} 
                className={`community-page-card glass-interactive ${isJoined ? 'joined' : ''}`}
                style={{ '--comm-color': comm.color }}
              >
                <div className="comm-card-main" onClick={() => isJoined && navigate(`/community/${comm.id}`)}>
                  <div className="comm-card-header">
                    <span className="comm-card-emoji">{comm.emoji}</span>
                    <span className="comm-card-badge">{comm.count}+ active</span>
                  </div>
                  <h4>{comm.name}</h4>
                  <p>{comm.description}</p>
                </div>

                <div className="comm-card-actions">
                  <button 
                    className={`btn ${isJoined ? 'btn-secondary' : 'btn-primary'} btn-sm`}
                    onClick={() => handleToggleCommunity(comm.id, isJoined)}
                  >
                    {isJoined ? (
                      <>
                        <FiCheck /> Joined
                      </>
                    ) : (
                      <>
                        <FiPlus /> Join Community
                      </>
                    )}
                  </button>
                  
                  {isJoined && (
                    <button 
                      className="btn btn-accent btn-sm btn-icon-only"
                      onClick={() => navigate(`/community/${comm.id}`)}
                      title="Browse Members"
                    >
                      Browse <FiArrowRight />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </MainLayout>
  );
};

export default Communities;
