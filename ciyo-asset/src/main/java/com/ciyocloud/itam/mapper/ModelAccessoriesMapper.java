package com.ciyocloud.itam.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ciyocloud.itam.entity.ModelAccessoriesEntity;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 型号配件关联Mapper接口
 */
@Mapper
public interface ModelAccessoriesMapper extends BaseMapper<ModelAccessoriesEntity> {

    List<ModelAccessoriesEntity> selectByModelId(Long modelId);

    void deleteByModelId(Long modelId);
}