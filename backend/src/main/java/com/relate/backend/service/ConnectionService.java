package com.relate.backend.service;

import com.relate.backend.dto.ConnectionDTO;
import com.relate.backend.dto.ConnectionRequestDTO;
import com.relate.backend.entity.Connection;
import com.relate.backend.entity.ConnectionRequest;

import java.util.List;

public interface ConnectionService {
    ConnectionRequest sendRequest(String fromUsername, String toUsername, String communityId);
    Connection acceptRequest(String username, Long requestId);
    void rejectRequest(String username, Long requestId);
    void cancelRequest(String username, Long requestId);
    void removeConnection(String username, String connectionId);
    List<ConnectionDTO> getActiveConnections(String username);
    List<ConnectionRequestDTO> getPendingRequests(String username);
}
