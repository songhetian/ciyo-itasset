package com.ciyocloud.itam.controller;

import com.ciyocloud.common.util.Result;
import com.ciyocloud.common.util.SecurityUtils;
import com.ciyocloud.itam.entity.FaultsEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.enums.FaultStatus;
import com.ciyocloud.itam.service.FaultsService;
import com.ciyocloud.itam.util.AssetCodeUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/itam/offering")
@RequiredArgsConstructor
public class OfferingController {

    private final FaultsService faultsService;
    private final AssetCodeUtils assetCodeUtils;

    @PostMapping("/report")
    public Result<Boolean> reportException(@RequestBody ExceptionReportReq req) {
        FaultsEntity fault = new FaultsEntity();
        fault.setFaultNo(assetCodeUtils.generateWithFormat(AssetCodeUtils.PREFIX_FAULT));
        fault.setAssetType(req.getTargetType());
        fault.setAssetId(req.getTargetId());
        fault.setFailureName(req.getFailureName());
        fault.setFailureDate(req.getFailureDate());
        fault.setDescription(req.getFailureDescription());
        fault.setReporterId(SecurityUtils.getUserId());
        fault.setReportTime(LocalDateTime.now());
        fault.setStatus(FaultStatus.REPORTED);
        return Result.success(faultsService.save(fault));
    }

    public static class ExceptionReportReq {
        private String targetType;
        private Long targetId;
        private String failureName;
        private String failureDate;
        private String failureDescription;

        public String getTargetType() { return targetType; }
        public void setTargetType(String targetType) { this.targetType = targetType; }
        public Long getTargetId() { return targetId; }
        public void setTargetId(Long targetId) { this.targetId = targetId; }
        public String getFailureName() { return failureName; }
        public void setFailureName(String failureName) { this.failureName = failureName; }
        public String getFailureDate() { return failureDate; }
        public void setFailureDate(String failureDate) { this.failureDate = failureDate; }
        public String getFailureDescription() { return failureDescription; }
        public void setFailureDescription(String failureDescription) { this.failureDescription = failureDescription; }
    }
}
