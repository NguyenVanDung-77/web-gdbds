package com.gdbds.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.request.InquiryCreateRequest;
import com.gdbds.backend.dto.response.InquiryResponse;
import com.gdbds.backend.service.InquiryService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/inquiries")
public class InquiryController {

    // =====================================================
    // SERVICE
    // =====================================================

    private final InquiryService
            inquiryService;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public InquiryController(
            InquiryService inquiryService
    ) {

        this.inquiryService =
                inquiryService;
    }


    // =====================================================
    // USER GỬI YÊU CẦU TƯ VẤN
    //
    // POST /api/inquiries
    //
    // Nếu USER đã đăng nhập:
    //      Authentication chứa email từ JWT.
    //      InquiryService sẽ tự gắn user_id.
    //
    // Nếu khách chưa đăng nhập:
    //      Authentication có thể null / anonymous.
    //      Inquiry.user sẽ để null.
    // =====================================================

    @PostMapping
    public ResponseEntity<InquiryResponse> create(

            @Valid
            @RequestBody
            InquiryCreateRequest request,

            Authentication authentication

    ) {

        InquiryResponse response =
                inquiryService
                        .create(
                                request,
                                authentication
                        );


        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        response
                );
    }
}