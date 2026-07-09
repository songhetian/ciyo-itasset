package com.ciyocloud.itam.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 设备配件清单实体类
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_device_accessories")
public class DeviceAccessoriesEntity extends SysBaseEntity {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long deviceId;

    private Long accessoryId;

    private Integer quantity;

    @TableLogic
    @TableField("deleted")
    private Integer deleted;
}
