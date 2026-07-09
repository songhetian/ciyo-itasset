package com.ciyocloud.itam.entity;

import com.alibaba.excel.annotation.ExcelIgnoreUnannotated;
import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import com.ciyocloud.itam.enums.ApplicationStatus;
import com.ciyocloud.itam.enums.ApplicationType;
import com.ciyocloud.itam.enums.AssetType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * 申请单对象 itam_apply
 * 包括：设备领用、配件申领、维修申请
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_apply")
@ExcelIgnoreUnannotated
public class ApplicationsEntity extends SysBaseEntity {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id")
    private Long id;

    /**
     * 申请单号
     */
    @TableField("apply_no")
    private String applyNo;

    /**
     * 申请类型
     */
    @NotNull(message = "申请类型不能为空")
    private ApplicationType applyType;

    /**
     * 资源类型 (device, accessory)
     */
    @NotNull(message = "资源类型不能为空")
    @TableField("asset_type")
    private AssetType itemType;

    /**
     * 资源 ID
     */
    @NotNull(message = "资源 ID不能为空")
    @TableField("asset_id")
    private Long itemId;

    /**
     * 申请数量
     */
    @NotNull(message = "申请数量不能为空")
    private Integer quantity;

    /**
     * 申请人 ID
     */
    @NotNull(message = "申请人 ID不能为空")
    @TableField("applicant_id")
    private Long applicantId;

    /**
     * 申请部门 ID
     */
    @TableField("applicant_dept_id")
    private Long applicantDeptId;

    /**
     * 审批人 ID
     */
    @TableField("approver_id")
    private Long approverId;

    /**
     * 审批时间
     */
    @TableField("approval_time")
    private LocalDateTime approvalTime;

    /**
     * 状态
     */
    private ApplicationStatus status;

    /**
     * 申请备注
     */
    @TableField("description")
    private String reason;

    /**
     * 审批意见
     */
    @TableField("approval_note")
    private String approvalRemark;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}