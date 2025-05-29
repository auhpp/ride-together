package com.ride_together.service.impl;

import com.ride_together.configuration.MinioConfig;
import com.ride_together.dto.response.ImageResponse;
import com.ride_together.enums.FolderType;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.service.ImageService;
import com.ride_together.util.SecurityUtil;
import io.minio.*;
import io.minio.errors.*;
import io.minio.http.Method;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.apache.commons.lang3.StringUtils;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ImageServiceImp implements ImageService {
    MinioClient minioClient;
    MinioConfig minioConfig;


    @Override
    public ImageResponse saveImage(MultipartFile file, String folder) {
        try {
            //file name
            String fileName = file.getOriginalFilename();
            String newFileName = System.currentTimeMillis() + "." + StringUtils.substringAfterLast(
                    fileName, ".");
            String objectName = folder + "/" + newFileName;
            //type
            String contentType = file.getContentType();
            // file format validation
            if (!Objects.equals(contentType, "image/jpeg") &&
                    !Objects.equals(contentType, "image/png")) {
                throw new AppException(ErrorCode.IMAGE_TYPE_NOT_SUPPORTED);
            }
            InputStream inputStream = file.getInputStream();
            ObjectWriteResponse objectWriteResponse = minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(minioConfig.getBucketName())
                            .object(objectName)
                            .contentType(contentType)
                            .stream(inputStream, inputStream.available(), -1)
                            .build());
            return ImageResponse.builder()
                    .filePath(objectWriteResponse.object())
                    .build();
        } catch (Exception e) {
            throw new AppException(ErrorCode.UPLOAD_FILE_FAIL);
        }
    }

    @Override
    public String getImage(String fileName, String folder) throws ServerException, InsufficientDataException,
            ErrorResponseException, IOException, NoSuchAlgorithmException, InvalidKeyException,
            InvalidResponseException, XmlParserException, InternalException {
        if (FolderType.AVATAR.name().equals(folder)) {
            String email = SecurityUtil.getCurrentUserLogin();
            fileName = "avatar/" + email + "/" + fileName;
        } else {
            throw new AppException(ErrorCode.FOLDER_TYPE_NOT_EXISTED);
        }
        if (!objectExist(fileName)) {
            throw new AppException(ErrorCode.IMAGE_NOT_EXISTED);
        }
        // create url
        GetPresignedObjectUrlArgs args = GetPresignedObjectUrlArgs.builder()
                .bucket(minioConfig.getBucketName())
                .object(fileName)
                .method(Method.GET)
                .build();
        return minioClient.getPresignedObjectUrl(args);

    }

    @Override
    public void deleteImg(String objectName) throws
            ServerException, InsufficientDataException, ErrorResponseException,
            IOException, NoSuchAlgorithmException, InvalidKeyException, InvalidResponseException,
            XmlParserException, InternalException {
        if (!objectExist(objectName)) {
            throw new AppException(ErrorCode.IMAGE_NOT_EXISTED);
        }
        minioClient.removeObject(
                RemoveObjectArgs.builder()
                        .bucket(minioConfig.getBucketName())
                        .object(objectName)
                        .build());
    }


    public boolean objectExist(String objectName) {
        boolean exist = true;
        try {
            //Check if object existed
            StatObjectArgs statArgs = StatObjectArgs.builder()
                    .bucket(minioConfig.getBucketName())
                    .object(objectName)
                    .build();
            minioClient.statObject(statArgs);
        } catch (Exception e) {
            exist = false;
        }
        return exist;
    }
}
