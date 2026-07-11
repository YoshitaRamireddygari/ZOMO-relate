import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth, useUser, useCommunities } from '../../context/AppContext';
import MainLayout from '../../layouts/MainLayout';
import Avatar from '../../components/Avatar/Avatar';
import Badge from '../../components/Badge/Badge';
import { FiArrowLeft, FiSearch, FiFilter, FiUserPlus, FiCheck, FiMessageSquare, FiCompass } from 'react-icons/fi';
import './CommunityMembers.css';

const CommunityMembers = () => {
  const { id: communityId } = useParams();
  const { currentUser } = useAuth();
  const { getMembersOfCommunity, communities, joinCommunity } = useCommunities();
  const { getRequestStatus, isConnected, sendConnectionRequest } = useUser();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState('all');
  const [interestFilter, setInterestFilter] = useState('all');

  const community = communities.find(c => c.id === communityId);
  
  if (!community) {
    return (
      <MainLayout>
        <div className="members-error-page">
          <h3>Community Not Found</h3>
          <button className="btn btn-primary" onClick={() => navigate('/communities')}>
            Back to Communities
          </button>
        </div>
      </MainLayout>
    );
  }

  // Check if current user is in this community
  const isJoined = currentUser?.communities?.includes(communityId);

  // Get members
  const members = getMembersOfCommunity(communityId);

  // Extract all unique interests of members in this community for the filter dropdown
  const allUniqueInterests = Array.from(
    new Set(members.flatMap(m => m.interests || []))
  );

  // Filter members based on search and filters
  const filteredMembers = members.filter(member => {
    const matchesSearch = 
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.username.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesGender = genderFilter === 'all' || member.gender === genderFilter;
    
    const matchesInterest = interestFilter === 'all' || member.interests.includes(interestFilter);

    return matchesSearch && matchesGender && matchesInterest;
  });

  const handleConnect = (e, username) => {
    e.stopPropagation(); // Prevent opening profile link
    sendConnectionRequest(username, communityId);
  };

  const handleJoinThisCommunity = () => {
    joinCommunity(communityId);
  };

  return (
    <MainLayout>
      <div className="community-members-wrapper anim-fade-in">
        {/* Back Link & Header */}
        <div className="members-header-nav">
          <Link to="/communities" className="back-link">
            <FiArrowLeft /> All Communities
          </Link>
        </div>

        <div className="community-hero-banner glass" style={{ '--comm-color': community.color }}>
          <div className="hero-banner-emoji">{community.emoji}</div>
          <div className="hero-banner-details">
            <h2>{community.name}</h2>
            <p>{community.description}</p>
          </div>
        </div>

        {!isJoined ? (
          /* Locked State if current user hasn't joined */
          <div className="community-locked-state glass anim-scale-up">
            <div className="locked-icon-circle">
              <FiCompass />
            </div>
            <h3>Join this Community to View Members</h3>
            <p>
              In RELATE, you must be a member of a relationship category to browse other people inside it. This guarantees shared intentions and clear expectations.
            </p>
            <button className="btn btn-primary" onClick={handleJoinThisCommunity}>
              Join {community.name}
            </button>
          </div>
        ) : (
          /* Members Content */
          <>
            {/* Filter Bar */}
            <div className="members-filter-bar glass">
              <div className="search-input-box">
                <FiSearch className="search-bar-icon" />
                <input 
                  type="text" 
                  placeholder="Search by name or username..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="filter-controls">
                <div className="filter-select-group">
                  <FiFilter className="filter-icon" />
                  <select 
                    value={genderFilter} 
                    onChange={(e) => setGenderFilter(e.target.value)}
                    aria-label="Filter by gender"
                  >
                    <option value="all">All Genders</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                  </select>
                </div>

                <div className="filter-select-group">
                  <FiFilter className="filter-icon" />
                  <select 
                    value={interestFilter} 
                    onChange={(e) => setInterestFilter(e.target.value)}
                    aria-label="Filter by interest"
                  >
                    <option value="all">All Interests</option>
                    {allUniqueInterests.map(interest => (
                      <option key={interest} value={interest}>{interest}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Members Grid */}
            <div className="members-grid-results">
              {filteredMembers.length === 0 ? (
                <div className="no-members-found glass">
                  <h4>No members match your criteria</h4>
                  <p>Try clearing your filters or searching for something else.</p>
                </div>
              ) : (
                filteredMembers.map(member => {
                  const reqStatus = getRequestStatus(member.username);
                  const connected = isConnected(member.username);

                  // Count matching interests with current user
                  const commonInterests = member.interests.filter(i => currentUser?.interests?.includes(i));

                  return (
                    <div 
                      key={member.username} 
                      className="member-profile-card glass-interactive"
                      onClick={() => navigate(`/user/${member.username}`)}
                    >
                      <div className="member-card-header">
                        <Avatar src={member.profilePicture} name={member.name} size="large" />
                        <div className="member-card-user-info">
                          <h4>{member.name}</h4>
                          <span>@{member.username}</span>
                          <span className="member-age-gender">{member.age} • {member.gender}</span>
                        </div>
                      </div>

                      <p className="member-card-bio">{member.bio}</p>

                      <div className="member-card-interests">
                        {member.interests.slice(0, 3).map(interest => {
                          const isCommon = currentUser?.interests?.includes(interest);
                          return (
                            <span key={interest} className={`interest-badge ${isCommon ? 'match' : ''}`}>
                              {interest}
                            </span>
                          );
                        })}
                        {member.interests.length > 3 && (
                          <span className="interest-badge-more">+{member.interests.length - 3}</span>
                        )}
                      </div>

                      <div className="member-card-footer">
                        {commonInterests.length > 0 && (
                          <span className="common-interests-match">
                            {commonInterests.length} common interest{commonInterests.length > 1 ? 's' : ''}
                          </span>
                        )}

                        <div className="member-connect-action">
                          {connected ? (
                            <button 
                              className="btn btn-secondary btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate('/chat');
                              }}
                            >
                              <FiMessageSquare /> Chat
                            </button>
                          ) : reqStatus ? (
                            reqStatus.status === 'pending' ? (
                              reqStatus.fromUsername === currentUser.username ? (
                                <button className="btn btn-secondary btn-sm" disabled>
                                  Pending
                                </button>
                              ) : (
                                <button 
                                  className="btn btn-primary btn-sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate('/requests');
                                  }}
                                >
                                  Accept Request
                                </button>
                              )
                            ) : (
                              <button 
                                className="btn btn-accent btn-sm"
                                onClick={(e) => handleConnect(e, member.username)}
                              >
                                <FiUserPlus /> Connect
                              </button>
                            )
                          ) : (
                            <button 
                              className="btn btn-accent btn-sm"
                              onClick={(e) => handleConnect(e, member.username)}
                            >
                              <FiUserPlus /> Connect
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default CommunityMembers;
