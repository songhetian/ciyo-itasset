package com.ciyocloud.itam.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.ciyocloud.itam.entity.FaultsEntity;
import com.ciyocloud.itam.vo.FaultsVO;

public interface FaultsService extends IService<FaultsEntity> {

    boolean handle(Long id, Long handlerId, String result);

    boolean close(Long id);

    Page<FaultsVO> queryPageVo(Page<FaultsEntity> page, FaultsEntity query);
}