package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.response.InquiryResponse;
import com.gdbds.backend.enums.InquiryStatus;
import com.gdbds.backend.service.AgentInquiryService;


@RestController
@RequestMapping("/api/agent/inquiries")
public class AgentInquiryController {

    // =====================================================
    // SERVICE
    // =====================================================

    private final AgentInquiryService
            agentInquiryService;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public AgentInquiryController(
            AgentInquiryService agentInquiryService
    ) {

        this.agentInquiryService =
                agentInquiryService;
    }


    // =====================================================
    // GET ALL
    //
    // GET /api/agent/inquiries
    //
    // GET /api/agent/inquiries?status=NEW
    // GET /api/agent/inquiries?status=CONTACTED
    // GET /api/agent/inquiries?status=APPOINTMENT
    // GET /api/agent/inquiries?status=CLOSED
    // GET /api/agent/inquiries?status=CANCELLED
    // =====================================================

    @GetMapping
    public List<InquiryResponse> getAll(
            @RequestParam(
                    required = false
            )
            InquiryStatus status
    ) {

        return agentInquiryService
                .getAll(
                        status
                );
    }


    // =====================================================
    // GET DETAIL
    //
    // GET /api/agent/inquiries/{id}
    // =====================================================

    @GetMapping("/{id}")
    public InquiryResponse getById(
            @PathVariable
            Long id
    ) {

        return agentInquiryService
                .getById(
                        id
                );
    }


    // =====================================================
    // CLAIM
    //
    // POST /api/agent/inquiries/{id}/claim
    //
    // NEW
    //  ↓
    // CONTACTED
    //
    // assignedAgent = Agent hiện tại
    // claimedAt     = thời gian hiện tại
    // =====================================================

    @PostMapping("/{id}/claim")
    public InquiryResponse claim(

            @PathVariable
            Long id,

            Authentication authentication

    ) {

        return agentInquiryService
                .claim(
                        id,
                        authentication
                );
    }


    // =====================================================
    // APPOINTMENT
    //
    // POST /api/agent/inquiries/{id}/appointment
    //
    // CONTACTED
    //      ↓
    // APPOINTMENT
    // =====================================================

    @PostMapping("/{id}/appointment")
    public InquiryResponse markAppointment(

            @PathVariable
            Long id,

            Authentication authentication

    ) {

        return agentInquiryService
                .markAppointment(
                        id,
                        authentication
                );
    }


    // =====================================================
    // COMPLETE
    //
    // POST /api/agent/inquiries/{id}/complete
    //
    // CONTACTED / APPOINTMENT
    //              ↓
    //           CLOSED
    //
    // Đồng thời:
    //
    // SALE
    // → Property.status = SOLD
    //
    // RENT
    // → Property.status = RENTED
    //
    // BĐS sẽ không còn xuất hiện trên website USER.
    // =====================================================

    @PostMapping("/{id}/complete")
    public InquiryResponse complete(

            @PathVariable
            Long id,

            Authentication authentication

    ) {

        return agentInquiryService
                .complete(
                        id,
                        authentication
                );
    }


    // =====================================================
    // CANCEL
    //
    // POST /api/agent/inquiries/{id}/cancel
    //
    // NEW / CONTACTED / APPOINTMENT
    //              ↓
    //          CANCELLED
    // =====================================================

    @PostMapping("/{id}/cancel")
    public InquiryResponse cancel(

            @PathVariable
            Long id,

            Authentication authentication

    ) {

        return agentInquiryService
                .cancel(
                        id,
                        authentication
                );
    }
}