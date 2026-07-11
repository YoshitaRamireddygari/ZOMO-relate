package com.relate.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Expose websocket endpoint for frontend connection, allowing wildcard origins for development
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*")
                .withSockJS();
                
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*");
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Messages prefixed with /app will be routed to MessageMapping controllers
        registry.setApplicationDestinationPrefixes("/app");
        
        // Enables simple memory-based broker to route messages back to client destinations
        registry.enableSimpleBroker("/topic", "/queue");
        
        // Prefix for user-specific routing
        registry.setUserDestinationPrefix("/user");
    }
}
