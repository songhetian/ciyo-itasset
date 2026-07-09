package com.ciyocloud.itam.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.ciyocloud.itam.entity.RepairsEntity;
import com.ciyocloud.itam.vo.RepairsVO;

import java.math.BigDecimal;

public interface RepairsService extends IService<RepairsEntity> {

    boolean start(Long id, Long repairmanId);

    boolean complete(Long id, BigDecimal cost, String resultDesc);

    Page<RepairsVO> queryPageVo(Page<RepairsEntity> page, RepairsEntity query);
}