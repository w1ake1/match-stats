package com.fenglin.springboottest.mapper;

import com.fenglin.springboottest.entity.EventInfo;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface EventInfoMapper extends BaseMapper<EventInfo> {
}
