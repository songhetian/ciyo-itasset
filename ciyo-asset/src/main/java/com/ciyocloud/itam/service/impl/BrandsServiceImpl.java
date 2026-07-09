package com.ciyocloud.itam.service.impl;

import com.ciyocloud.common.mybatis.service.BaseServiceImpl;
import com.ciyocloud.itam.entity.BrandsEntity;
import com.ciyocloud.itam.mapper.BrandsMapper;
import com.ciyocloud.itam.service.BrandsService;
import org.springframework.stereotype.Service;

@Service
public class BrandsServiceImpl extends BaseServiceImpl<BrandsMapper, BrandsEntity> implements BrandsService {
}