package com.ciyocloud.itam.vo;

import com.ciyocloud.itam.entity.ApplicationsEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
public class ApplicationsVO extends ApplicationsEntity {

    private static final long serialVersionUID = 1L;

    private String applicantName;
    private String approverName;
    private String itemName;
    private String itemNo;
}