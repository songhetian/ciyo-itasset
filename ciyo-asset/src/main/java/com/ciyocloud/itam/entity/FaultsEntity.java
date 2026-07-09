package com.ciyocloud.itam.entity;

import com.alibaba.excel.annotation.ExcelIgnoreUnannotated;
import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import com.ciyocloud.itam.enums.FaultStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * 故障对象 itam_fault
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_fault")
@ExcelIgnoreUnannotated
public class FaultsEntity extends SysBaseEntity {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id")
    private Long id;

    @TableField("fault_no")
    private String faultNo;

    @TableField("asset_type")
    private String assetType;

    @TableField("asset_id")
    private Long assetId;

    @NotNull(message = "设备 ID不能为空")
    @TableField("device_id")
    private Long deviceId;

    @NotNull(message = "故障类型不能为空")
    @TableField("fault_type")
    private String faultType;

    @TableField("failure_name")
    private String failureName;

    @TableField("failure_date")
    private String failureDate;

    @NotNull(message = "故障描述不能为空")
    @TableField("fault_description")
    private String description;

    @TableField("report_time")
    private LocalDateTime reportTime;

    @NotNull(message = "上报人 ID不能为空")
    @TableField("reporter_id")
    private Long reporterId;

    private FaultStatus status;

    @TableField("resolved_by")
    private Long handlerId;

    @TableField("resolve_time")
    private LocalDateTime handleTime;

    @TableField("resolve_description")
    private String handleResult;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}