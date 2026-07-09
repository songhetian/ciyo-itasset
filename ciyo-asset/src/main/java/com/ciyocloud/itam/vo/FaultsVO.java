package com.ciyocloud.itam.vo;

import com.ciyocloud.itam.entity.FaultsEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class FaultsVO extends FaultsEntity {
    private String deviceName;
    private String deviceNo;
    private String reporterName;
    private String handlerName;
}