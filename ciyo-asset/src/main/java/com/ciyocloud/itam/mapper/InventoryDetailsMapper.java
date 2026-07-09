package com.ciyocloud.itam.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.itam.entity.InventoryDetailsEntity;
import com.ciyocloud.itam.vo.InventoryDetailVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface InventoryDetailsMapper extends BaseMapper<InventoryDetailsEntity> {

    Page<InventoryDetailVO> selectDetailPage(@Param("page") Page<InventoryDetailVO> page,
                                             @Param("ew") Wrapper<InventoryDetailsEntity> queryWrapper);
}