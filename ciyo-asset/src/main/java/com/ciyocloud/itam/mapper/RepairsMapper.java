package com.ciyocloud.itam.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.itam.entity.RepairsEntity;
import com.ciyocloud.itam.vo.RepairsVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface RepairsMapper extends BaseMapper<RepairsEntity> {

    Page<RepairsVO> selectPageVo(IPage<RepairsVO> page, @Param(Constants.WRAPPER) Wrapper<RepairsEntity> queryWrapper);

    List<RepairsVO> selectListVo(@Param(Constants.WRAPPER) Wrapper<RepairsEntity> queryWrapper);
}