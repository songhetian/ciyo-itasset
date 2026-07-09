package com.ciyocloud.itam.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ciyocloud.itam.entity.AccessoryBrandsEntity;

import java.util.List;

/**
 * 配件品牌关联Service接口
 */
public interface AccessoryBrandsService extends IService<AccessoryBrandsEntity> {

    List<AccessoryBrandsEntity> getByAccessoryId(Long accessoryId);

    List<AccessoryBrandsEntity> getByBrandId(Long brandId);

    void saveByAccessoryId(Long accessoryId, List<Long> brandIds);

    void removeByAccessoryId(Long accessoryId);

    void removeByBrandId(Long brandId);
}