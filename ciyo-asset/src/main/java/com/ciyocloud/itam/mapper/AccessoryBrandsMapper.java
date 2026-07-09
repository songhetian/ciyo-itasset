package com.ciyocloud.itam.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ciyocloud.itam.entity.AccessoryBrandsEntity;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 配件品牌关联Mapper接口
 */
@Mapper
public interface AccessoryBrandsMapper extends BaseMapper<AccessoryBrandsEntity> {

    List<AccessoryBrandsEntity> selectByAccessoryId(Long accessoryId);

    List<AccessoryBrandsEntity> selectByBrandId(Long brandId);

    void deleteByAccessoryId(Long accessoryId);

    void deleteByBrandId(Long brandId);
}