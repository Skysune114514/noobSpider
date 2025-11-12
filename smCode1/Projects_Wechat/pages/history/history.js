// pages/history/history.js
// 浏览历史页面 - 显示用户浏览过的文章列表，提供查看和清空功能

// 引入浏览历史管理工具类，用于操作本地存储的浏览历史数据
const { BrowseHistoryManager } = require('../../utils/storage.js')

Page({
  /**
   * 页面的初始数据
   * 这些数据会绑定到页面的WXML中，当数据变化时页面会自动更新
   */
  data: {
    historyList: []  // 浏览历史数组，每个元素包含文章信息和格式化后的浏览时间
  },

  /**
   * 生命周期函数--监听页面加载
   * 页面第一次加载时调用，用于初始化数据
   * 
   * @param {Object} options 页面参数，从其他页面传递过来的数据
   */
  onLoad(options) {
    this.loadHistory()  // 加载浏览历史数据
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   * 页面第一次渲染完成时调用，此时页面已经可以响应用户操作
   */
  onReady() {
    // 页面渲染完成，可以在这里进行一些初始化操作
  },

  /**
   * 生命周期函数--监听页面显示
   * 每次页面显示时都会调用，确保数据是最新的
   * 比如从文章详情页返回时，需要刷新历史列表
   */
  onShow() {
    // 每次显示页面时刷新数据，确保显示最新的浏览历史
    this.loadHistory()
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },

  /**
   * 加载浏览历史
   */
  loadHistory() {
    try {
      const history = BrowseHistoryManager.getHistory()
      
      this.setData({
        historyList: history
      })
      
      console.log('浏览历史加载完成，共', history.length, '条记录')
    } catch (error) {
      console.error('加载浏览历史失败:', error)
    }
  },



  /**
   * 跳转到文章详情
   * 当用户点击历史记录中的文章时，跳转到文章详情页
   * 
   * @param {Object} e 事件对象，包含用户点击的数据
   */
  goToArticle(e) {
    // 从事件对象中获取文章链接
    const url = e.currentTarget.dataset.url
    
    // 跳转到文章详情页，将文章链接作为参数传递
    wx.navigateTo({
      url: `/pages/article/article?id=${encodeURIComponent(url)}`
    })
  },

  /**
   * 清空浏览历史
   * 显示确认对话框，用户确认后清空所有浏览历史
   */
  clearHistory() {
    // 显示确认对话框，防止用户误操作
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有浏览历史吗？此操作不可恢复。',
      confirmColor: '#e98f36',  // 确认按钮颜色
      success: (res) => {
        // 用户点击确认后执行清空操作
        if (res.confirm) {
          // 步骤1：清空本地存储中的浏览历史
          BrowseHistoryManager.clearHistory()
          
          // 步骤2：清空页面显示的历史列表
          this.setData({
            historyList: []
          })
          
          // 步骤3：显示成功提示
          wx.showToast({
            title: '已清空浏览历史',
            icon: 'success'
          })
        }
      }
    })
  }
})