package com.relate.backend.controller;

import com.relate.backend.dto.ConnectionDTO;
import com.relate.backend.dto.ConnectionRequestDTO;
import com.relate.backend.entity.Connection;
import com.relate.backend.entity.ConnectionRequest;
import com.relate.backend.response.ApiResponse;
import com.relate.backend.service.ConnectionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/connections")
public class ConnectionController {

    private final ConnectionService connectionService;

    @Autowired
    public ConnectionController(ConnectionService connectionService) {
        this.connectionService = connectionService;
    }

    @PostMapping("/request")
    public ResponseEntity<ApiResponse<ConnectionRequest>> sendConnectionRequest(
            Principal principal,
            @RequestParam String toUsername,
            @RequestParam String communityId) {
        
        ConnectionRequest request = connectionService.sendRequest(principal.getName(), toUsername, communityId);
        return ResponseEntity.ok(ApiResponse.success(request, "Connection request sent successfully!"));
    }

    @PutMapping("/accept")
    public ResponseEntity<ApiResponse<Connection>> acceptConnectionRequest(
            Principal principal,
            @RequestParam Long requestId) {
        
        Connection connection = connectionService.acceptRequest(principal.getName(), requestId);
        return ResponseEntity.ok(ApiResponse.success(connection, "Connection request accepted successfully!"));
    }

    @PutMapping("/reject")
    public ResponseEntity<ApiResponse<String>> rejectConnectionRequest(
            Principal principal,
            @RequestParam Long requestId) {
        
        connectionService.rejectRequest(principal.getName(), requestId);
        return ResponseEntity.ok(ApiResponse.success(null, "Connection request rejected successfully!"));
    }

    @DeleteMapping("/remove")
    public ResponseEntity<ApiResponse<String>> removeConnection(
            Principal principal,
            @RequestParam String connectionId) {
        
        connectionService.removeConnection(principal.getName(), connectionId);
        return ResponseEntity.ok(ApiResponse.success(null, "Connection removed successfully!"));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ConnectionDTO>>> getActiveConnections(Principal principal) {
        List<ConnectionDTO> connections = connectionService.getActiveConnections(principal.getName());
        return ResponseEntity.ok(ApiResponse.success(connections, "Active connections fetched successfully!"));
    }

    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<List<ConnectionRequestDTO>>> getPendingRequests(Principal principal) {
        List<ConnectionRequestDTO> requests = connectionService.getPendingRequests(principal.getName());
        return ResponseEntity.ok(ApiResponse.success(requests, "Pending connection requests fetched successfully!"));
    }
}
