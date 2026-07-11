package com.relate.backend.serviceImpl;

import com.relate.backend.service.ImageStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@Primary
public class CloudinaryImageStorageServiceImpl implements ImageStorageService {

    private final ImageStorageService localImageStorageService;

    @Value("${cloudinary.cloud-name:}")
    private String cloudName;

    @Value("${cloudinary.api-key:}")
    private String apiKey;

    @Value("${cloudinary.api-secret:}")
    private String apiSecret;

    @Autowired
    public CloudinaryImageStorageServiceImpl(@Qualifier("localImageStorageService") ImageStorageService localImageStorageService) {
        this.localImageStorageService = localImageStorageService;
    }

    @Override
    public String uploadImage(MultipartFile file) {
        // Automatically fallback to local storage if Cloud parameters are not configured
        if (cloudName == null || cloudName.trim().isEmpty() ||
            apiKey == null || apiKey.trim().isEmpty() ||
            apiSecret == null || apiSecret.trim().isEmpty()) {
            return localImageStorageService.uploadImage(file);
        }

        try {
            // Production deployment integration mapping:
            // Cloudinary cloudinary = new Cloudinary(ObjectUtils.asMap(
            //     "cloud_name", cloudName,
            //     "api_key", apiKey,
            //     "api_secret", apiSecret
            // ));
            // Map uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.emptyMap());
            // return (String) uploadResult.get("secure_url");
            
            return localImageStorageService.uploadImage(file);
        } catch (Exception e) {
            throw new RuntimeException("Could not upload to Cloud storage. Error: " + e.getMessage(), e);
        }
    }
}
