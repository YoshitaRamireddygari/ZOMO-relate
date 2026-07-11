package com.relate.backend.serviceImpl;

import com.relate.backend.dto.ConnectionDTO;
import com.relate.backend.dto.ConnectionRequestDTO;
import com.relate.backend.entity.Connection;
import com.relate.backend.entity.ConnectionRequest;
import com.relate.backend.entity.Profile;
import com.relate.backend.entity.User;
import com.relate.backend.enums.RequestStatus;
import com.relate.backend.exception.BadRequestException;
import com.relate.backend.exception.ResourceNotFoundException;
import com.relate.backend.repository.ChatMessageRepository;
import com.relate.backend.repository.ConnectionRepository;
import com.relate.backend.repository.ConnectionRequestRepository;
import com.relate.backend.repository.UserRepository;
import com.relate.backend.service.ConnectionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ConnectionServiceImpl implements ConnectionService {

    private final ConnectionRequestRepository requestRepository;
    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final com.relate.backend.service.NotificationService notificationService;

    @Autowired
    public ConnectionServiceImpl(ConnectionRequestRepository requestRepository,
                                 ConnectionRepository connectionRepository,
                                 UserRepository userRepository,
                                 ChatMessageRepository chatMessageRepository,
                                 com.relate.backend.service.NotificationService notificationService) {
        this.requestRepository = requestRepository;
        this.connectionRepository = connectionRepository;
        this.userRepository = userRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.notificationService = notificationService;
    }

    @Override
    @Transactional
    public ConnectionRequest sendRequest(String fromUsername, String toUsername, String communityId) {
        if (fromUsername.equalsIgnoreCase(toUsername)) {
            throw new BadRequestException("You cannot connect with yourself!");
        }

        // Verify recipient exists
        User toUser = userRepository.findByUsername(toUsername.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Recipient user not found: " + toUsername));

        // Check if connection request already exists
        Optional<ConnectionRequest> existingRequest = requestRepository.findBetweenUsers(
                fromUsername.toLowerCase().trim(), toUsername.toLowerCase().trim());
        if (existingRequest.isPresent()) {
            throw new BadRequestException("A connection request already exists between you and " + toUsername);
        }

        // Check if already connected
        List<Connection> activeConnections = connectionRepository.findByUsername(fromUsername.toLowerCase().trim());
        boolean alreadyConnected = activeConnections.stream()
                .anyMatch(conn -> conn.getUsernames().contains(toUsername.toLowerCase().trim()));
        if (alreadyConnected) {
            throw new BadRequestException("You are already connected with " + toUsername);
        }

        ConnectionRequest request = new ConnectionRequest();
        request.setFromUsername(fromUsername.toLowerCase().trim());
        request.setToUsername(toUsername.toLowerCase().trim());
        request.setCommunityId(communityId);
        request.setStatus(RequestStatus.PENDING);
        request.setTimestamp(LocalDateTime.now());

        ConnectionRequest savedRequest = requestRepository.save(request);

        // Trigger alert notification
        notificationService.createNotification(
                toUsername,
                "New Match Invite",
                fromUsername + " sent you a connection request in the " + communityId + " community.",
                "CONNECTION_REQUEST"
        );

        return savedRequest;
    }

    @Override
    @Transactional
    public Connection acceptRequest(String username, Long requestId) {
        ConnectionRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection request not found for ID: " + requestId));

        if (!request.getToUsername().equalsIgnoreCase(username)) {
            throw new BadRequestException("You are not authorized to accept this connection request!");
        }

        if (request.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("This connection request has already been processed!");
        }

        // Update status and save
        request.setStatus(RequestStatus.ACCEPTED);
        requestRepository.save(request);

        // Create connection pairing
        Connection connection = new Connection();
        connection.setId("conn_" + UUID.randomUUID().toString().substring(0, 8));
        
        List<String> pairedUsernames = new ArrayList<>();
        pairedUsernames.add(request.getFromUsername());
        pairedUsernames.add(request.getToUsername());
        
        connection.setUsernames(pairedUsernames);
        connection.setCommunityId(request.getCommunityId());
        connection.setTimestamp(LocalDateTime.now());

        Connection savedConnection = connectionRepository.save(connection);

        // Trigger alert notification
        notificationService.createNotification(
                request.getFromUsername(),
                "Request Accepted",
                username + " accepted your connection request! You can now start chatting.",
                "CONNECTION_ACCEPTED"
        );

        return savedConnection;
    }

    @Override
    @Transactional
    public void rejectRequest(String username, Long requestId) {
        ConnectionRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection request not found for ID: " + requestId));

        if (!request.getToUsername().equalsIgnoreCase(username)) {
            throw new BadRequestException("You are not authorized to reject this connection request!");
        }

        requestRepository.delete(request);
    }

    @Override
    @Transactional
    public void cancelRequest(String username, Long requestId) {
        ConnectionRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection request not found for ID: " + requestId));

        if (!request.getFromUsername().equalsIgnoreCase(username)) {
            throw new BadRequestException("You are not authorized to cancel this connection request!");
        }

        requestRepository.delete(request);
    }

    @Override
    @Transactional
    public void removeConnection(String username, String connectionId) {
        Connection connection = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection not found for ID: " + connectionId));

        if (!connection.getUsernames().contains(username.toLowerCase().trim())) {
            throw new BadRequestException("You are not authorized to delete this connection!");
        }

        // Delete active pairing and chat logs
        connectionRepository.delete(connection);
        chatMessageRepository.deleteByConnectionId(connectionId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ConnectionDTO> getActiveConnections(String username) {
        List<Connection> connections = connectionRepository.findByUsername(username.toLowerCase().trim());
        
        return connections.stream()
                .map(conn -> {
                    String otherUsername = conn.getUsernames().stream()
                            .filter(u -> !u.equalsIgnoreCase(username))
                            .findFirst()
                            .orElse("");
                    
                    User otherUser = userRepository.findByUsername(otherUsername).orElse(null);
                    String otherName = otherUsername;
                    String otherProfilePic = null;
                    
                    if (otherUser != null && otherUser.getProfile() != null) {
                        otherName = otherUser.getProfile().getName();
                        otherProfilePic = otherUser.getProfile().getProfilePicture();
                    }

                    return new ConnectionDTO(
                            conn.getId(),
                            otherUsername,
                            otherName,
                            otherProfilePic,
                            conn.getCommunityId(),
                            conn.getTimestamp()
                    );
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ConnectionRequestDTO> getPendingRequests(String username) {
        List<ConnectionRequest> requests = requestRepository.findByToUsernameAndStatus(
                username.toLowerCase().trim(), RequestStatus.PENDING);
        
        return requests.stream()
                .map(req -> {
                    User sender = userRepository.findByUsername(req.getFromUsername()).orElse(null);
                    String senderName = req.getFromUsername();
                    String senderProfilePic = null;
                    
                    if (sender != null && sender.getProfile() != null) {
                        senderName = sender.getProfile().getName();
                        senderProfilePic = sender.getProfile().getProfilePicture();
                    }

                    return new ConnectionRequestDTO(
                            req.getId(),
                            req.getFromUsername(),
                            senderName,
                            senderProfilePic,
                            req.getCommunityId(),
                            req.getTimestamp()
                    );
                })
                .collect(Collectors.toList());
    }
}
