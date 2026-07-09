package com.ciyocloud.itam.vo;

import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.List;

@Data
@EqualsAndHashCode(callSuper = true)
public class DeviceDetailVO extends DeviceVO {

    private List<AccessoriesVO> accessories;

    private ModelsVO model;

    private String assetsStatusDesc;
}
