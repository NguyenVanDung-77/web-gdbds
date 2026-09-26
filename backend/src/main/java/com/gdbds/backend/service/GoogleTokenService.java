package com.gdbds.backend.service;

import java.util.Collections;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.gdbds.backend.dto.response.GoogleProfile;
import com.gdbds.backend.exception.BadRequestException;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;


@Service
public class GoogleTokenService {

    private final String clientId;


    public GoogleTokenService(
            @Value("${app.google.client-id:}")
            String clientId
    ) {

        this.clientId =
                clientId;
    }


    public GoogleProfile verify(
            String credential
    ) {

        // =================================================
        // GOOGLE CHƯA ĐƯỢC CẤU HÌNH
        // =================================================

        if (
                clientId == null
                ||
                clientId.isBlank()
        ) {

            throw new BadRequestException(
                    "Google Login chưa được cấu hình trên hệ thống"
            );
        }


        if (
                credential == null
                ||
                credential.isBlank()
        ) {

            throw new BadRequestException(
                    "Google credential không được để trống"
            );
        }


        try {

            GoogleIdTokenVerifier verifier =
                    new GoogleIdTokenVerifier.Builder(
                            new NetHttpTransport(),
                            GsonFactory.getDefaultInstance()
                    )
                            .setAudience(
                                    Collections.singletonList(
                                            clientId
                                    )
                            )
                            .build();


            GoogleIdToken idToken =
                    verifier.verify(
                            credential
                    );


            if (idToken == null) {

                throw new BadRequestException(
                        "Google credential không hợp lệ"
                );
            }


            GoogleIdToken.Payload payload =
                    idToken.getPayload();


            String subject =
                    payload.getSubject();


            String email =
                    payload.getEmail();


            Boolean emailVerified =
                    payload.getEmailVerified();


            String fullName =
                    (String)
                            payload.get(
                                    "name"
                            );


            String avatarUrl =
                    (String)
                            payload.get(
                                    "picture"
                            );


            if (
                    email == null
                    ||
                    email.isBlank()
            ) {

                throw new BadRequestException(
                        "Không lấy được email từ Google"
                );
            }


            if (
                    !Boolean.TRUE.equals(
                            emailVerified
                    )
            ) {

                throw new BadRequestException(
                        "Email Google chưa được xác minh"
                );
            }


            return new GoogleProfile(

                    subject,

                    email,

                    fullName,

                    avatarUrl
            );


        } catch (
                BadRequestException exception
        ) {

            throw exception;


        } catch (Exception exception) {

            throw new BadRequestException(
                    "Không thể xác minh tài khoản Google"
            );
        }
    }
}