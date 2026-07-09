package com.ciyocloud.itam.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.itam.entity.InventoryTasksEntity;
import com.ciyocloud.itam.vo.InventoryTasksVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface InventoryTasksMapper extends BaseMapper<InventoryTasksEntity> {

    Page<InventoryTasksVO> selectPageVo(IPage<InventoryTasksVO> page, @Param(Constants.WRAPPER) Wrapper<InventoryTasksEntity> queryWrapper);

    List<InventoryTasksVO> selectListVo(@Param(Constants.WRAPPER) Wrapper<InventoryTasksEntity> queryWrapper);
}