import assert from 'node:assert/strict';
import test from 'node:test';
import {activityArt, applicationIcons} from '../src/portfolio/activity-art.js';

const appId = '123456789012345678';
const assetId = '345678901234567890';
const game = {application_id:appId};

test('Discord artwork accepts asset IDs and media proxies', ()=>{
  const assets = {large_image:assetId, small_image:'mp:external/example'};
  assert.equal(activityArt({...game,assets}).src,
    'https://cdn.discordapp.com/app-assets/' + appId + '/' + assetId + '.png?size=128');
  const path = 'external/signature/https/example.com/cover.jpg';
  assert.equal(activityArt({assets:{large_image:'mp:' + path}}).src,
    'https://media.discordapp.net/' + path);
  assert.equal(activityArt({...game,assets:{small_image:assetId}}).src,
    activityArt({...game,assets}).src);
});

test('active game artwork takes precedence over album art', ()=>{
  const song = {album_art_url:'https://i.scdn.co/image/cover'};
  assert.deepEqual(activityArt(null, song), {src:song.album_art_url, appId:''});
  assert.deepEqual(activityArt(game, song), {src:'',appId});
  assert.deepEqual(activityArt(null, null), {src:'',appId:''});
});

test('only trusted image sources and well-formed Discord IDs are used', async ()=>{
  for (const large_image of ['https://unrelated.example/art', 'http://cdn.discordapp.com/image',
    'https://i.scdn.co.example/image/a', 'https://unrelated.example@cdn.discordapp.com/art', 'data:image/gif;base64,abc']) {
    assert.equal(activityArt({assets:{large_image}}).src, '');
  }
  assert.deepEqual(activityArt({application_id:'bad/id',assets:{large_image:assetId}}), {appId:'',src:''});
  assert.deepEqual(await applicationIcons('bad/id'), []);
});

test('look up icon and cover by app ID without sharing browser credentials', async t=>{
  const icon = 'a'.repeat(32), cover = 'b'.repeat(32);
  const app = {id:appId, icon, cover_image:cover};
  const controller = new AbortController();
  t.mock.method(globalThis, 'fetch', async (url, options)=>{
    assert.equal(url, 'https://discord.com/api/v10/applications/' + appId + '/rpc');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'no-referrer');
    assert.equal(options.signal, controller.signal);
    return {ok:true,json:async()=>app};
  });
  const urls = await applicationIcons(appId, controller.signal);
  assert.deepEqual(urls, [icon,cover].map(hash=>
    'https://cdn.discordapp.com/app-icons/' + appId + '/' + hash + '.png?size=128'));
  app.id = assetId;
  assert.deepEqual(await applicationIcons(appId, controller.signal), []);
});
