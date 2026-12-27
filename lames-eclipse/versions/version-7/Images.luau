--!native
--!nocheck
-- Decode les planches rangees en texte dans la place : base64, puis LZ4 (bloc), puis palette de 256 couleurs.
local Images = {}
local TABLE = buffer.create(256)
for i = 1, 64 do
	buffer.writeu8(TABLE, string.byte("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", i), i - 1)
end
function Images.decoder(texte, l, h)
	local src = buffer.fromstring(texte)
	local n = buffer.len(src)
	local r8, w8 = buffer.readu8, buffer.writeu8
	local brut = buffer.create(n // 4 * 3)
	local o = 0
	for i = 0, n - 4, 4 do
		local v = r8(TABLE, r8(src, i)) * 262144 + r8(TABLE, r8(src, i + 1)) * 4096 + r8(TABLE, r8(src, i + 2)) * 64 + r8(TABLE, r8(src, i + 3))
		w8(brut, o, v // 65536)
		w8(brut, o + 1, v // 256 % 256)
		w8(brut, o + 2, v % 256)
		o += 3
	end
	while string.byte(texte, n) == 61 do n -= 1; o -= 1 end
	local total = l * h
	local pix = buffer.create(total * 4)
	local pal = table.create(256)
	for i = 0, 255 do pal[i + 1] = buffer.readu32(brut, i * 4) end
	local idx = buffer.create(total)
	local s, d = 1024, 0
	while s < o do
		local jeton = r8(brut, s)
		s += 1
		local lit = jeton // 16
		if lit == 15 then
			repeat local b = r8(brut, s); s += 1; lit += b until b < 255
		end
		buffer.copy(idx, d, brut, s, lit)
		s += lit
		d += lit
		if s >= o then break end
		local dist = r8(brut, s) + r8(brut, s + 1) * 256
		s += 2
		local long = jeton % 16
		if long == 15 then
			repeat local b = r8(brut, s); s += 1; long += b until b < 255
		end
		long += 4
		if dist >= long then
			buffer.copy(idx, d, idx, d - dist, long)
		elseif dist == 1 then
			buffer.fill(idx, d, r8(idx, d - 1), long)
		else
			for k = d, d + long - 1 do w8(idx, k, r8(idx, k - dist)) end
		end
		d += long
	end
	assert(d == total, "planche incomplete")
	for i = 0, total - 1 do buffer.writeu32(pix, i * 4, pal[r8(idx, i) + 1]) end
	return pix
end
return Images
