package com.ciyocloud.itam.entity;

import com.alibaba.excel.annotation.ExcelIgnoreUnannotated;
import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import com.ciyocloud.itam.enums.RepairStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 维修单对象 itam_repair
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_repair")
@ExcelIgnoreUnannotated
public class RepairsEntity extends SysBaseEntity {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id")
    private Long id;

    /**
     * 维修单号
     */
    @TableField("repair_no")
    private String repairNo;

    /**
     * 设备 ID
     */
    @NotNull(message = "设备 ID不能为空")
    @TableField("device_id")
    private Long deviceId;

    /**
     * 关联故障ID
     */
    @TableField("fault_id")
    private Long faultId;

    /**
     * 维修类型
     */
    @NotNull(message = "维修类型不能为空")
    @TableField("repair_type")
    private String repairType;

    /**
     * 申请人 ID
     */
    @NotNull(message = "申请人 ID不能为空")
    @TableField("applicant_id")
    private Long applicantId;

    /**
     * 故障描述
     */
    @NotNull(message = "故障描述不能为空")
    @TableField("repair_description")
    private String description;

    /**
     * 维修时间
     */
    @TableField("repair_date")
    private LocalDateTime repairDate;

    /**
     * 状态
     */
    private RepairStatus status;

    /**
     * 维修人员
     */
    @TableField("repairer_id")
    private Long repairmanId;

    /**
     * 维修费用
     */
    @TableField("repair_cost")
    private BigDecimal repairCost;

    /**
     * 维修结果说明
     */
    @TableField("result_desc")
    private String resultDesc;

    /**
     * 完成时间
     */
    @TableField("complete_time")
    private LocalDateTime completeTime;

    /**
     * 备注
     */
    @TableField("note")
    private String remark;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}