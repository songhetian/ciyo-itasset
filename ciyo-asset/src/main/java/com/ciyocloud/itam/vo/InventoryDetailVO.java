package com.ciyocloud.itam.vo;

import com.ciyocloud.itam.enums.InventoryResult;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class InventoryDetailVO {

    private Long id;

    private Long taskId;

    private Long deviceId;

    private String deviceNo;

    private String deviceName;

    private InventoryResult result;

    private String resultDesc;

    private LocalDateTime checkTime;

    private Long checkerId;

    private String checkerName;

    private String remark;
}
