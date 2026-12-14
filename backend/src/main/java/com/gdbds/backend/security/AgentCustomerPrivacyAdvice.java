
package com.gdbds.backend.security;

import java.util.List;
import java.util.Objects;

import org.springframework.core.MethodParameter;
import org.springframework.http.MediaType;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;

import com.gdbds.backend.controller.AgentConsignmentController;
import com.gdbds.backend.controller.AgentInquiryController;

import com.gdbds.backend.dto.response.AgentConsignmentResponse;
import com.gdbds.backend.dto.response.InquiryResponse;

import com.gdbds.backend.service.CurrentUserService;

@RestControllerAdvice(
        assignableTypes = {
                AgentConsignmentController.class,
                AgentInquiryController.class
        }
)
public class AgentCustomerPrivacyAdvice
        implements ResponseBodyAdvice<Object> {

    private final CurrentUserService currentUserService;

    public AgentCustomerPrivacyAdvice(
            CurrentUserService currentUserService
    ) {
        this.currentUserService = currentUserService;
    }

    @Override
    public boolean supports(
            MethodParameter returnType,
            Class<? extends HttpMessageConverter<?>>
                    converterType
    ) {
        return true;
    }

    @Override
    public Object beforeBodyWrite(
            Object body,
            MethodParameter returnType,
            MediaType selectedContentType,
            Class<? extends HttpMessageConverter<?>>
                    selectedConverterType,
            ServerHttpRequest request,
            ServerHttpResponse response
    ) {

        if (body == null) {
            return null;
        }

        if (!(body instanceof List<?>)
                && !(body instanceof InquiryResponse)
                && !(body instanceof AgentConsignmentResponse)) {

            return body;
        }

        Long currentAgentId =
                currentUserService
                        .getCurrentUser()
                        .getId();

        if (body instanceof List<?> items) {

            return items.stream()
                    .map(item ->
                            protect(item, currentAgentId)
                    )
                    .toList();
        }

        return protect(body, currentAgentId);
    }

    private Object protect(
            Object body,
            Long currentAgentId
    ) {

        if (body instanceof InquiryResponse inquiry) {

            return protectInquiry(
                    inquiry,
                    currentAgentId
            );
        }

        if (body instanceof AgentConsignmentResponse consignment) {

            return protectConsignment(
                    consignment,
                    currentAgentId
            );
        }

        return body;
    }

    private boolean canViewContact(
            Long assignedAgentId,
            Long currentAgentId
    ) {

        return assignedAgentId == null
                || Objects.equals(
                        assignedAgentId,
                        currentAgentId
                );
    }

    // =====================================================
    // BAO VE THONG TIN TU VAN
    // =====================================================

    private InquiryResponse protectInquiry(
            InquiryResponse item,
            Long currentAgentId
    ) {

        if (canViewContact(
                item.assignedAgentId(),
                currentAgentId
        )) {
            return item;
        }

        return new InquiryResponse(

                item.id(),

                item.propertyId(),

                item.propertyCode(),

                item.propertyTitle(),

                item.propertySlug(),

                item.propertyAddress(),

                item.transactionType(),

                item.propertyPrice(),

                item.propertyCurrency(),

                item.propertyStatus(),

                // Không trả User ID của khách hàng
                null,

                // Ẩn thông tin cá nhân
                "Đã ẩn thông tin",

                null,

                null,

                null,

                item.status(),

                item.assignedAgentId(),

                item.assignedAgentName(),

                item.claimedAt(),

                item.completedAt(),

                item.createdAt(),

                item.updatedAt()
        );
    }

    // =====================================================
    // BAO VE THONG TIN KY GUI
    // =====================================================

    private AgentConsignmentResponse protectConsignment(
            AgentConsignmentResponse item,
            Long currentAgentId
    ) {

        if (canViewContact(
                item.assignedAgentId(),
                currentAgentId
        )) {
            return item;
        }

        return new AgentConsignmentResponse(

                item.id(),

                "Hồ sơ ký gửi #" + item.id(),

                // Ẩn thông tin cá nhân
                "Đã ẩn thông tin",

                null,

                null,

                item.transactionType(),

                item.propertyTypeId(),

                item.propertyTypeName(),

                item.projectId(),

                item.projectName(),

                // Ẩn địa chỉ chi tiết và tọa độ
                "Đã ẩn địa chỉ",

                null,

                null,

                item.expectedPrice(),

                item.priceNegotiable(),

                item.area(),

                item.bedrooms(),

                item.bathrooms(),

                item.floor(),

                item.direction(),

                item.balconyDirection(),

                item.furnitureStatus(),

                item.legalStatus(),

                item.propertyStatus(),

                item.propertyView(),

                // Ẩn mô tả riêng tư
                null,

                item.amenities(),

                item.status(),

                item.assignedAgentId(),

                item.assignedAgentName(),

                item.claimedAt(),

                item.completedAt(),

                item.createdAt(),

                item.updatedAt(),

                // Ẩn danh sách ảnh ký gửi
                List.of()
        );
    }
}
