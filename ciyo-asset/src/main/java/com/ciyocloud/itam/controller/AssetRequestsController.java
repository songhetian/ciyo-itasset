package com.ciyocloud.itam.controller;

import com.ciyocloud.common.util.Result;
import com.ciyocloud.common.util.SecurityUtils;
import com.ciyocloud.itam.entity.ApplicationsEntity;
import com.ciyocloud.itam.enums.ApplicationType;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.service.ApplicationsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/itam/asset-requests")
@RequiredArgsConstructor
public class AssetRequestsController {

    private final ApplicationsService applicationsService;

    @PostMapping("/submit")
    public Result<Boolean> submit(@RequestBody SubmitRequestParams params) {
        ApplicationsEntity application = new ApplicationsEntity();
        application.setApplicantId(SecurityUtils.getUserId());
        application.setApplyType(ApplicationType.fromCode(params.getItemType()));
        application.setItemType(AssetType.fromCode(params.getItemType()));
        application.setItemId(params.getItemId());
        application.setQuantity(params.getQuantity());
        application.setReason(params.getReason());
        return Result.success(applicationsService.save(application));
    }

    public static class SubmitRequestParams {
        private String itemType;
        private Long categoryId;
        private Long itemId;
        private Integer quantity;
        private String reason;
        private Boolean isLongTerm;
        private String expectedReturnTime;

        public String getItemType() { return itemType; }
        public void setItemType(String itemType) { this.itemType = itemType; }
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public Long getItemId() { return itemId; }
        public void setItemId(Long itemId) { this.itemId = itemId; }
        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
        public Boolean getIsLongTerm() { return isLongTerm; }
        public void setIsLongTerm(Boolean isLongTerm) { this.isLongTerm = isLongTerm; }
        public String getExpectedReturnTime() { return expectedReturnTime; }
        public void setExpectedReturnTime(String expectedReturnTime) { this.expectedReturnTime = expectedReturnTime; }
    }
}
