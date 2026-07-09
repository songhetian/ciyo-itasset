package com.ciyocloud.itam.vo;

import com.ciyocloud.itam.entity.RepairsEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class RepairsVO extends RepairsEntity {
    private String deviceName;
    private String deviceNo;
    private String applicantName;
    private String repairmanName;
}