<template>
  <div class="app">
    <router-view />
    <van-tabbar route :border="true" class="tabbar">
      <van-tabbar-item to="/" icon="home-o">签到</van-tabbar-item>
      <van-tabbar-item to="/sites" icon="cluster-o">中转站</van-tabbar-item>
      <van-tabbar-item to="/history" icon="records">记录</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<style>
:root {
  --primary: #1989fa;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: #f7f8fa;
}
.app {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 60px;
}
.tabbar { max-width: 480px; left: 50% !important; transform: translateX(-50%); }
</style>
