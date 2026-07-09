package com.ciyocloud.itam.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.ciyocloud.itam.entity.ApplicationsEntity;
import com.ciyocloud.itam.vo.ApplicationsVO;

public interface ApplicationsService extends IService<ApplicationsEntity> {

    boolean approve(Long id, Long approverId, String remark);

    boolean reject(Long id, Long approverId, String remark);

    Page<ApplicationsVO> queryPageVo(Page<ApplicationsEntity> page, ApplicationsEntity query);
}