package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.response.AgentConsignmentResponse;
import com.gdbds.backend.enums.ConsignmentStatus;
import com.gdbds.backend.service.AgentConsignmentService;


@RestController
@RequestMapping(
        "/api/agent/consignments"
)
public class AgentConsignmentController {

    private final AgentConsignmentService
            service;


    public AgentConsignmentController(
            AgentConsignmentService service
    ) {

        this.service =
                service;
    }


    // =====================================================
    // DANH SÁCH
    // =====================================================

    @GetMapping
    public ResponseEntity<
            List<AgentConsignmentResponse>
            > getAll(

            @RequestParam(
                    required = false
            )
            ConsignmentStatus status

    ) {

        return ResponseEntity.ok(
                service.getAll(
                        status
                )
        );
    }


    // =====================================================
    // CHI TIẾT
    // =====================================================

    @GetMapping(
            "/{id}"
    )
    public ResponseEntity<AgentConsignmentResponse>
            getById(

            @PathVariable
            Long id

    ) {

        return ResponseEntity.ok(
                service.getById(
                        id
                )
        );
    }


    // =====================================================
    // TIẾP NHẬN
    //
    // NEW -> CONTACTED
    // =====================================================

    @PostMapping(
            "/{id}/claim"
    )
    public ResponseEntity<AgentConsignmentResponse>
            claim(

            @PathVariable
            Long id,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                service.claim(
                        id,
                        authentication
                )
        );
    }


    // =====================================================
    // XÁC MINH
    //
    // CONTACTED -> VERIFIED
    // =====================================================

    @PostMapping(
            "/{id}/verify"
    )
    public ResponseEntity<AgentConsignmentResponse>
            verify(

            @PathVariable
            Long id,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                service.verify(
                        id,
                        authentication
                )
        );
    }


    // =====================================================
    // ĐĂNG BẤT ĐỘNG SẢN
    //
    // VERIFIED -> CONVERTED
    // =====================================================

    @PostMapping(
            "/{id}/publish"
    )
    public ResponseEntity<AgentConsignmentResponse>
            publish(

            @PathVariable
            Long id,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                service.publish(
                        id,
                        authentication
                )
        );
    }


    // =====================================================
    // KHÔNG PHÙ HỢP
    // =====================================================

    @PostMapping(
            "/{id}/reject"
    )
    public ResponseEntity<AgentConsignmentResponse>
            reject(

            @PathVariable
            Long id,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                service.reject(
                        id,
                        authentication
                )
        );
    }
}