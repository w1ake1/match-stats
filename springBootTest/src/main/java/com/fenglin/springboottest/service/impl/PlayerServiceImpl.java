package com.fenglin.springboottest.service.impl;

import com.fenglin.springboottest.entity.Player;
import com.fenglin.springboottest.mapper.PlayerMapper;
import com.fenglin.springboottest.service.PlayerService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

@Service
public class PlayerServiceImpl extends ServiceImpl<PlayerMapper, Player> implements PlayerService {
}
